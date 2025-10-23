import readline from "node:readline";
import path from "node:path";

import { fetchStream } from "./http";
import { RAW_DATA_DIR, TARGET_VERB_COUNT, UNIMORPH_LICENSE, UNIMORPH_URL } from "./config";
import { ensureDir, writeJson, writeJsonLines } from "./io";
import { logger } from "./logger";
import { normalizeNfc } from "./text";
import type { UniMorphRow } from "./types";

interface UniMorphLemma {
  lemma: string;
  forms: UniMorphRow[];
}

async function main() {
  await ensureDir(RAW_DATA_DIR);

  const stream = await fetchStream(UNIMORPH_URL);
  const rl = readline.createInterface({
    input: stream,
    crlfDelay: Infinity,
  });

  const verbs = new Map<string, UniMorphRow[]>();
  let total = 0;
  let verbRows = 0;

  for await (const line of rl) {
    total += 1;
    if (!line || line.startsWith("#")) continue;
    const [lemmaRaw, formRaw, featureRaw] = line.split("\t");
    if (!lemmaRaw || !formRaw || !featureRaw) continue;

    const features = featureRaw.split(";").filter(Boolean);
    if (!features.includes("V")) continue;

    verbRows += 1;

    const lemma = normalizeNfc(lemmaRaw);
    const form = normalizeNfc(formRaw);

    const entry: UniMorphRow = {
      lemma,
      form,
      features,
    };

    if (!verbs.has(lemma)) {
      verbs.set(lemma, [entry]);
    } else {
      verbs.get(lemma)!.push(entry);
    }
  }

  const aggregated: UniMorphLemma[] = Array.from(verbs.entries())
    .map(([lemma, forms]) => ({ lemma, forms }))
    .sort((a, b) => a.lemma.localeCompare(b.lemma, "es"));

  const limited = aggregated.slice(0, TARGET_VERB_COUNT);

  const outputPath = path.join(RAW_DATA_DIR, "unimorph-verbs.jsonl");
  await writeJsonLines(outputPath, limited);

  await writeJson(path.join(RAW_DATA_DIR, "unimorph-metadata.json"), {
    source: UNIMORPH_URL,
    license: UNIMORPH_LICENSE,
    totalLines: total,
    verbRows,
    uniqueVerbs: verbs.size,
    retained: limited.length,
    generatedAt: new Date().toISOString(),
  });

  logger.info(
    `UniMorph verbs written: ${limited.length} (from ${verbs.size} unique lemmas, ${verbRows} verb rows)`
  );
}

main().catch((error) => {
  logger.error(`02_fetch_unimorph failed: ${(error as Error).stack ?? error}`);
  process.exitCode = 1;
});
