import path from "node:path";

import PQueue from "p-queue";
import { DataSource } from "@prisma/client";
import {
  prisma,
  seedLemmaWithForms,
  STANDARD_VERB_SLOTS,
  type VerbFormInput,
} from "@spanish/database";

import {
  PROCESSED_DATA_DIR,
  DEFAULT_CONCURRENCY,
  PILOT_SAMPLE_SIZE,
} from "./config";
import { ensureDir, readJsonLines, writeJsonLines, writeJson } from "./io";
import { logger } from "./logger";
import type { VerbSeedPayload } from "./types";
import { callStructuredChat, getCompletionModel } from "./openaiClient";
import { ParadigmGenerationSchema } from "./paradigmSchemas";
import { formatSlot, normalizeNfc } from "./text";

const SEEDS_PATH = path.join(PROCESSED_DATA_DIR, "verb-seeds.jsonl");
const OUTPUT_PATH = path.join(PROCESSED_DATA_DIR, "fill-missing-results.jsonl");
const SUMMARY_PATH = path.join(PROCESSED_DATA_DIR, "fill-missing-summary.json");

interface FillResult {
  lemma: string;
  generated: number;
  missingBefore: number;
  pilot: boolean;
  skipped: boolean;
}

const MODEL = getCompletionModel();

type ExistingSlotContext = {
  slot: string;
  forms: string[];
  sources: string[];
};

async function generateMissingParadigm(
  lemma: string,
  gloss: string | undefined,
  missingSlots: string[],
  existing: ExistingSlotContext[]
): Promise<VerbFormInput[]> {
  if (!missingSlots.length) {
    return [];
  }

  const slotSummary = existing
    .map((entry) => {
      const forms = entry.forms.join(", ");
      const sourceList = entry.sources.join("/");
      return `- ${formatSlot(entry.slot)}: ${forms} (sources: ${sourceList})`;
    })
    .join("\n");

  const missingList = missingSlots
    .map((slot) => `- ${formatSlot(slot)}`)
    .join("\n");

  const prompt = `You are completing the Spanish verb paradigm for the lemma "${lemma}"${
    gloss ? ` (English gloss: ${gloss})` : ""
  }.

Existing forms already verified:
${slotSummary || "(none)"}

Please provide the inflected forms for the remaining slots:
${missingList}

Guidelines:
- Only answer for slots listed under "remaining slots".
- Output fully inflected forms in standard modern European Spanish.
- Preserve diacritics and reflexive markers if applicable.
- If you are unsure for a slot, omit it.
- Do not repeat forms we already have.
- Provide brief rationale when useful.

Return JSON matching the provided schema.`;

  const response = await callStructuredChat({
    prompt,
    schema: ParadigmGenerationSchema,
    model: MODEL,
  });

  const allowedSlots = new Set(missingSlots);

  return response.forms
    .filter((form) => allowedSlots.has(form.slot))
    .map((form) => ({
      slot: form.slot,
      form: normalizeNfc(form.form),
      source: DataSource.OPENAI_COMPLETION,
      confidence: form.confidence ?? null,
      features: form.rationale ? { rationale: form.rationale } : undefined,
    }));
}

const uniqueBySlot = (forms: VerbFormInput[]) => {
  const map = new Map<string, VerbFormInput>();
  for (const form of forms) {
    if (!map.has(form.slot)) {
      map.set(form.slot, form);
    }
  }
  return Array.from(map.values());
};

async function main() {
  await ensureDir(PROCESSED_DATA_DIR);

  const seeds = await readJsonLines<VerbSeedPayload>(SEEDS_PATH);
  const runAll = process.argv.includes("--all");
  const targetSeeds = runAll ? seeds : seeds.slice(0, PILOT_SAMPLE_SIZE);

  logger.info(
    `Processing ${targetSeeds.length} lemmas (mode: ${runAll ? "full" : "pilot"})`
  );

  const queue = new PQueue({ concurrency: DEFAULT_CONCURRENCY });
  const results: FillResult[] = [];

  for (const seed of targetSeeds) {
    queue.add(async () => {
      const lemmaRecord = await seedLemmaWithForms({
        lemma: {
          lemma: seed.lemma,
          englishGloss: seed.englishGloss,
          frequencyRank: seed.frequencyRank,
          pilotSample: seed.pilotSample ?? !runAll,
        },
        forms: seed.forms,
        sources: seed.sources,
      });

      const existingForms = await prisma.verbForm.findMany({
        where: { lemmaId: lemmaRecord.lemma.id },
      });

      const existingContextMap = new Map<string, ExistingSlotContext>();
      for (const form of existingForms) {
        const slot = form.slot;
        const entry = existingContextMap.get(slot) ?? {
          slot,
          forms: [],
          sources: [],
        };
        entry.forms.push(form.form);
        entry.sources.push(form.source);
        existingContextMap.set(slot, entry);
      }

      const existingSlots = new Set(existingContextMap.keys());
      const missingSlots = STANDARD_VERB_SLOTS.filter(
        (slot) => !existingSlots.has(slot)
      );

      if (missingSlots.length === 0) {
        logger.info(`Lemma ${seed.lemma} already complete; skipping generation.`);
        results.push({
          lemma: seed.lemma,
          generated: 0,
          missingBefore: 0,
          pilot: Boolean(seed.pilotSample ?? !runAll),
          skipped: true,
        });
        return;
      }

      logger.info(
        `Lemma ${seed.lemma}: ${missingSlots.length} missing slots -> generating via ${DEFAULT_MODEL}`
      );

      let generatedForms: VerbFormInput[] = [];

      try {
        generatedForms = await generateMissingParadigm(
          seed.lemma,
          seed.englishGloss,
          missingSlots,
          Array.from(existingContextMap.values())
        );
      } catch (error) {
        logger.error(
          `OpenAI generation failed for ${seed.lemma}: ${(error as Error).message}`
        );
      }

      const normalizedGenerated = uniqueBySlot(
        generatedForms.map((form) => ({
          ...form,
          source: form.source ?? DataSource.OPENAI_COMPLETION,
        }))
      );

      if (normalizedGenerated.length) {
        await seedLemmaWithForms({
          lemma: {
            lemma: seed.lemma,
          },
          forms: normalizedGenerated,
        });
      }

      results.push({
        lemma: seed.lemma,
        generated: normalizedGenerated.length,
        missingBefore: missingSlots.length,
        pilot: Boolean(seed.pilotSample ?? !runAll),
        skipped: false,
      });
    });
  }

  await queue.onIdle();

  await writeJsonLines(OUTPUT_PATH, results);
  await writeJson(SUMMARY_PATH, {
    generatedAt: new Date().toISOString(),
    total: results.length,
    generated: results.filter((result) => result.generated > 0).length,
    skipped: results.filter((result) => result.skipped).length,
    model: DEFAULT_MODEL,
  });

  logger.info(`Fill missing paradigms complete for ${results.length} lemmas.`);
}

main().catch((error) => {
  logger.error(`04_fill_missing_paradigms failed: ${(error as Error).stack ?? error}`);
  process.exitCode = 1;
});
