import path from "node:path";

import PQueue from "p-queue";
import { AuditStatus, ParadigmStatus } from "@prisma/client";
import { prisma, STANDARD_VERB_SLOTS } from "@spanish/database";

import {
  DEFAULT_CONCURRENCY,
  PILOT_SAMPLE_SIZE,
  PROCESSED_DATA_DIR,
} from "./config";
import { ensureDir, readJsonLines, writeJson, writeJsonLines } from "./io";
import { logger } from "./logger";
import { callStructuredChat, getAuditModel } from "./openaiClient";
import { ParadigmAuditSchema } from "./paradigmSchemas";
import { formatSlot } from "./text";
import type { VerbSeedPayload } from "./types";

const MODEL = getAuditModel();
const SEEDS_PATH = path.join(PROCESSED_DATA_DIR, "verb-seeds.jsonl");
const OUTPUT_PATH = path.join(
  PROCESSED_DATA_DIR,
  "audit-results.jsonl"
);
const SUMMARY_PATH = path.join(PROCESSED_DATA_DIR, "audit-summary.json");

type AuditResultRecord = {
  lemma: string;
  verdict: AuditStatus;
  missingSlots: string[];
  model: string;
};

const renderParadigm = (forms: Map<string, string | null>) =>
  STANDARD_VERB_SLOTS.map((slot) => {
    const form = forms.get(slot) ?? null;
    return `- ${formatSlot(slot)}: ${form ?? "<missing>"}`;
  }).join("\n");

async function runAudit(lemmaId: string, lemma: string, gloss?: string) {
  const forms = await prisma.verbForm.findMany({
    where: { lemmaId },
    orderBy: { slot: "asc" },
  });

  const paradigm = await prisma.verbParadigm.findUnique({
    where: { lemmaId },
  });

  const formMap = new Map<string, string | null>();
  for (const slot of STANDARD_VERB_SLOTS) {
    formMap.set(slot, null);
  }

  for (const form of forms) {
    const existing = formMap.get(form.slot);
    if (existing) continue;
    formMap.set(form.slot, form.form);
  }

  const missingSlots = STANDARD_VERB_SLOTS.filter(
    (slot) => !formMap.get(slot)
  );

  const glossSuffix = gloss ? ` (English gloss: ${gloss})` : "";

  const prompt = `You are auditing the Spanish verb paradigm for lemma "${lemma}"${glossSuffix}.

Here is the current paradigm coverage:
${renderParadigm(formMap)}

Tasks:
1. Flag any incorrect forms (orthography or morphology) and explain why.
2. Identify missing or duplicate forms.
3. Provide an overall verdict.

Return JSON that conforms to the schema.`;

  const response = await callStructuredChat({
    prompt,
    schema: ParadigmAuditSchema,
    model: MODEL,
  });

  const verdict: AuditStatus =
    response.verdict === "pass"
      ? AuditStatus.pass
      : response.verdict === "changes_requested"
      ? AuditStatus.changes_requested
      : AuditStatus.rejected;

  const summary = response.modelNotes
    ? `${response.summary}\n\nNotes: ${response.modelNotes}`
    : response.summary;

  await prisma.paradigmAudit.create({
    data: {
      lemmaId,
      status: verdict,
      auditorModel: MODEL,
      summary,
      issues: response.issues,
    },
  });

  if (paradigm) {
    const nextStatus =
      verdict === AuditStatus.pass
        ? ParadigmStatus.filled
        : ParadigmStatus.needs_review;

    await prisma.verbParadigm.update({
      where: { lemmaId },
      data: { status: nextStatus },
    });
  }

  return {
    lemma,
    verdict,
    missingSlots,
    model: MODEL,
  } satisfies AuditResultRecord;
}

async function main() {
  await ensureDir(PROCESSED_DATA_DIR);

  const seeds = await readJsonLines<VerbSeedPayload>(SEEDS_PATH);
  const runAll = process.argv.includes("--all");
  const targetSeeds = runAll ? seeds : seeds.slice(0, PILOT_SAMPLE_SIZE);

  const queue = new PQueue({ concurrency: DEFAULT_CONCURRENCY });
  const results: AuditResultRecord[] = [];

  for (const seed of targetSeeds) {
    queue.add(async () => {
      try {
        const lemmaRecord = await prisma.verbLemma.findUnique({
          where: { lemma: seed.lemma },
        });

        if (!lemmaRecord) {
          logger.warn(`Lemma ${seed.lemma} missing from database; skipping audit.`);
          return;
        }

        const auditResult = await runAudit(
          lemmaRecord.id,
          lemmaRecord.lemma,
          lemmaRecord.englishGloss ?? undefined
        );

        results.push(auditResult);
      } catch (error) {
        logger.error(
          `Audit failed for ${seed.lemma}: ${(error as Error).message}`
        );
      }
    });
  }

  await queue.onIdle();

  await writeJsonLines(OUTPUT_PATH, results);
  await writeJson(SUMMARY_PATH, {
    generatedAt: new Date().toISOString(),
    totalAudited: results.length,
    pass: results.filter((record) => record.verdict === AuditStatus.pass).length,
    changesRequested: results.filter((record) => record.verdict === AuditStatus.changes_requested).length,
    rejected: results.filter((record) => record.verdict === AuditStatus.rejected).length,
    model: MODEL,
  });

  logger.info(`Audit complete for ${results.length} lemmas using ${MODEL}.`);
}

main().catch((error) => {
  logger.error(`05_audit_paradigms failed: ${(error as Error).stack ?? error}`);
  process.exitCode = 1;
});
