import path from "node:path";

import { fetchAndDecompress } from "./http";
import { RAW_DATA_DIR, TARGET_VERB_COUNT, WIKTEXTRACT_LICENSE, WIKTEXTRACT_URL } from "./config";
import { ensureDir, streamJsonLines, writeJson, writeJsonLines } from "./io";
import { logger } from "./logger";
import { normalizeNfc } from "./text";
import type { WiktextractVerb } from "./types";

interface WiktextractSanitized {
  lemma: string;
  englishGlosses: string[];
  frequencyRank?: number;
  forms: {
    form: string;
    tags?: string[];
    source?: string;
  }[];
}

async function main() {
  await ensureDir(RAW_DATA_DIR);

  const buffer: Map<string, WiktextractSanitized> = new Map();
  const stream = await fetchAndDecompress(WIKTEXTRACT_URL);

  let total = 0;
  await streamJsonLines<WiktextractVerb>(stream, (entry) => {
    total += 1;
    if ((entry.lang_code ?? entry.lang) !== "es") {
      return;
    }
    const posTags = entry.tags ?? [];
    const pos = entry.pos ?? "";
    const isVerb =
      pos === "verb" ||
      posTags.includes("verb") ||
      posTags.includes("verb form");
    if (!isVerb) {
      return;
    }

    const lemma = normalizeNfc(entry.word);
    if (!lemma) {
      return;
    }

    const englishGlosses =
      entry.senses
        ?.flatMap((sense) => sense.glosses ?? sense.raw_glosses ?? [])
        .map((gloss) => gloss.trim())
        .filter(Boolean) ?? [];

    const forms =
      entry.forms
        ?.filter((form) => !!form.form)
        .map((form) => ({
          form: normalizeNfc(form.form!),
          tags: form.tags,
          source: form.source,
        })) ?? [];

    const record = buffer.get(lemma);

    if (record) {
      const combinedForms = [...record.forms];
      for (const form of forms) {
        if (!combinedForms.find((existing) => existing.form === form.form)) {
          combinedForms.push(form);
        }
      }

      buffer.set(lemma, {
        lemma,
        englishGlosses: Array.from(
          new Set([...record.englishGlosses, ...englishGlosses])
        ),
        frequencyRank:
          record.frequencyRank ??
          (typeof entry.frequency === "number" ? entry.frequency : undefined),
        forms: combinedForms,
      });
    } else {
      buffer.set(lemma, {
        lemma,
        englishGlosses: Array.from(new Set(englishGlosses)),
        frequencyRank:
          typeof entry.frequency === "number" ? entry.frequency : undefined,
        forms,
      });
    }
  });

  const verbs = Array.from(buffer.values());
  verbs.sort((a, b) => {
    const rankA = a.frequencyRank ?? Number.POSITIVE_INFINITY;
    const rankB = b.frequencyRank ?? Number.POSITIVE_INFINITY;
    return rankA - rankB;
  });

  const limited = verbs.slice(0, TARGET_VERB_COUNT);

  const outputPath = path.join(RAW_DATA_DIR, "wiktextract-verbs.jsonl");
  await writeJsonLines(outputPath, limited);

  await writeJson(path.join(RAW_DATA_DIR, "wiktextract-metadata.json"), {
    source: WIKTEXTRACT_URL,
    license: WIKTEXTRACT_LICENSE,
    totalEntries: total,
    verbCandidates: verbs.length,
    uniqueVerbLemmas: buffer.size,
    retained: limited.length,
    generatedAt: new Date().toISOString(),
  });

  logger.info(
    `Wiktextract verbs written: ${limited.length} (from ${verbs.length} verbs, ${total} total entries)`
  );
}

main().catch((error) => {
  logger.error(`01_fetch_wiktextract failed: ${(error as Error).stack ?? error}`);
  process.exitCode = 1;
});
