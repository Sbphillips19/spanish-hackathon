import path from "node:path";

import { DataSource } from "@prisma/client";

import { PROCESSED_DATA_DIR, RAW_DATA_DIR, TARGET_VERB_COUNT, PILOT_SAMPLE_SIZE } from "./config";
import { readJsonLines, writeJson, writeJsonLines, ensureDir } from "./io";
import { logger } from "./logger";
import type { UniMorphRow, VerbSeedPayload } from "./types";
import type { VerbFormInput } from "@spanish/database";
import { normalizeNfc } from "./text";

type WiktextractRecord = {
  lemma: string;
  englishGlosses: string[];
  frequencyRank?: number;
  forms: {
    form: string;
    tags?: string[];
    source?: string;
  }[];
};

interface UniMorphRecord {
  lemma: string;
  forms: UniMorphRow[];
}

const WIKTEXTRACT_PATH = path.join(RAW_DATA_DIR, "wiktextract-verbs.jsonl");
const UNIMORPH_PATH = path.join(RAW_DATA_DIR, "unimorph-verbs.jsonl");

const OUTPUT_PATH = path.join(PROCESSED_DATA_DIR, "verb-seeds.jsonl");
const OUTPUT_METADATA_PATH = path.join(PROCESSED_DATA_DIR, "verb-seeds-metadata.json");

const personMap: Record<string, string> = {
  "1": "1",
  "2": "2",
  "3": "3",
  "first-person": "1",
  "second-person": "2",
  "third-person": "3",
};

const numberMap: Record<string, string> = {
  SG: "s",
  PL: "p",
  singular: "s",
  plural: "p",
};

const moodMap: Record<string, string> = {
  IND: "indicative",
  SBJV: "subjunctive",
  IMP: "imperative",
  indicative: "indicative",
  subjunctive: "subjunctive",
  imperative: "imperative",
};

const tenseMap: Record<string, string> = {
  PRS: "present",
  PST: "preterite",
  IPFV: "imperfect",
  FUT: "future",
  COND: "conditional",
  present: "present",
  preterite: "preterite",
  imperfect: "imperfect",
  future: "future",
  conditional: "conditional",
};

const normalizeSlot = (components: {
  mood: string | null;
  tense: string | null;
  person: string | null;
  number: string | null;
  polarity?: "affirmative" | "negative";
}) => {
  if (!components.mood) return null;

  if (components.mood === "imperative") {
    if (!components.person || !components.number) return null;
    const polarity = components.polarity ?? "affirmative";
    return `imperative_${polarity}_${components.person}${components.number}`;
  }

  if (!components.tense) return null;
  if (!components.person || !components.number) return null;
  return `${components.mood}_${components.tense}_${components.person}${components.number}`;
};

const unimorphSlot = (row: UniMorphRow) => {
  const featureSet = new Set(row.features);

  if (featureSet.has("INF")) return "nonfinite_infinitive";
  if (featureSet.has("GER")) return "nonfinite_gerund";
  if (featureSet.has("PTCP")) return "nonfinite_past_participle";

  const mood = Array.from(featureSet)
    .map((feature) => moodMap[feature])
    .find((value) => !!value);

  const tenseRaw = Array.from(featureSet)
    .map((feature) => {
      if (feature === "PST" && featureSet.has("SBJV")) {
        return featureSet.has("IPFV") ? "imperfect_ra" : "preterite";
      }
      return tenseMap[feature];
    })
    .find((value) => !!value);

  const personRaw = Array.from(featureSet)
    .map((feature) => personMap[feature])
    .find((value) => !!value);

  const numberRaw = Array.from(featureSet)
    .map((feature) => numberMap[feature])
    .find((value) => !!value);

  if (!mood) return null;

  let tense = tenseRaw ?? null;
  if (mood === "subjunctive" && tense === "preterite") {
    tense = "imperfect_ra";
  }

  if (mood === "imperative" && featureSet.has("NEG")) {
    return normalizeSlot({
      mood,
      tense,
      person: personRaw ?? null,
      number: numberRaw ?? null,
      polarity: "negative",
    });
  }

  return normalizeSlot({
    mood,
    tense,
    person: personRaw ?? null,
    number: numberRaw ?? null,
  });
};

const wiktextractSlot = (tags: string[] | undefined) => {
  if (!tags?.length) return null;
  const normalizedTags = tags.map((tag) => tag.toLowerCase());

  if (normalizedTags.includes("infinitive")) return "nonfinite_infinitive";
  if (normalizedTags.includes("gerund")) return "nonfinite_gerund";
  if (normalizedTags.includes("participle")) return "nonfinite_past_participle";

  const mood = normalizedTags.map((tag) => moodMap[tag]).find(Boolean) ?? null;
  const tense = normalizedTags.map((tag) => tenseMap[tag]).find(Boolean) ?? null;

  const person =
    normalizedTags
      .map((tag) => personMap[tag])
      .find(Boolean) ?? null;

  const number =
    normalizedTags
      .map((tag) => numberMap[tag])
      .find(Boolean) ?? null;

  const polarity = normalizedTags.includes("negative") ? "negative" : "affirmative";

  return normalizeSlot({
    mood,
    tense,
    person,
    number,
    polarity: polarity === "negative" ? "negative" : undefined,
  });
};

const sanitizeForm = (form: string) => normalizeNfc(form);

const mergeForms = (
  wiktextract: WiktextractRecord | undefined,
  unimorph: UniMorphRecord | undefined
) => {
  const formMap = new Map<string, VerbFormInput>();

  if (wiktextract?.forms) {
    for (const form of wiktextract.forms) {
      const slot = wiktextractSlot(form.tags);
      if (!slot) continue;
      const value = sanitizeForm(form.form);
      if (!value) continue;
      if (!formMap.has(slot)) {
        formMap.set(slot, {
          slot,
          form: value,
          source: DataSource.WIKTEXTRACT,
          features: form.tags ? { tags: form.tags } : undefined,
        });
      }
    }
  }

  if (unimorph?.forms) {
    for (const row of unimorph.forms) {
      const slot = unimorphSlot(row);
      if (!slot) continue;
      const value = sanitizeForm(row.form);
      if (!value) continue;
      if (!formMap.has(slot)) {
        formMap.set(slot, {
          slot,
          form: value,
          source: DataSource.UNIMORPH,
          features: { unimorph: row.features },
        });
      } else {
        const existing = formMap.get(slot)!;
        if (existing.source === DataSource.WIKTEXTRACT) {
          formMap.set(slot, {
            ...existing,
            features: {
              ...(existing.features ?? {}),
              unimorph: row.features,
            },
          });
        }
      }
    }
  }

  return Array.from(formMap.values());
};

async function main() {
  await ensureDir(PROCESSED_DATA_DIR);

  const wiktextract = await readJsonLines<WiktextractRecord>(WIKTEXTRACT_PATH);
  const unimorph = await readJsonLines<UniMorphRecord>(UNIMORPH_PATH);

  const wikMap = new Map<string, WiktextractRecord>();
  for (const record of wiktextract) {
    wikMap.set(normalizeNfc(record.lemma), record);
  }

  const uniMap = new Map<string, UniMorphRecord>();
  for (const record of unimorph) {
    uniMap.set(normalizeNfc(record.lemma), record);
  }

  const combinedLemmas = Array.from(
    new Set([...wikMap.keys(), ...uniMap.keys()])
  ).slice(0, TARGET_VERB_COUNT);

  const seeds: VerbSeedPayload[] = combinedLemmas.map((lemma, index) => {
    const wikiRecord = wikMap.get(lemma);
    const uniRecord = uniMap.get(lemma);

    const forms = mergeForms(wikiRecord, uniRecord);

    const englishGloss = wikiRecord?.englishGlosses?.[0];
    const frequencyRank = wikiRecord?.frequencyRank;

    const sources = [
      ...(wikiRecord
        ? [
            {
              dataset: DataSource.WIKTEXTRACT,
              metadata: {
                englishGlosses: wikiRecord.englishGlosses,
              },
            },
          ]
        : []),
      ...(uniRecord
        ? [
            {
              dataset: DataSource.UNIMORPH,
              metadata: {
                rowCount: uniRecord.forms.length,
              },
            },
          ]
        : []),
    ];

    return {
      lemma,
      englishGloss,
      frequencyRank,
      pilotSample: index < PILOT_SAMPLE_SIZE,
      wiktextract: wikiRecord,
      unimorphForms: uniRecord?.forms,
      forms,
      sources,
    };
  });

  await writeJsonLines(OUTPUT_PATH, seeds);
  await writeJson(OUTPUT_METADATA_PATH, {
    generatedAt: new Date().toISOString(),
    totalSeeds: seeds.length,
    pilotSampleSize: PILOT_SAMPLE_SIZE,
    targetVerbCount: TARGET_VERB_COUNT,
  });

  logger.info(
    `Merged verb seeds written: ${seeds.length} (pilot: ${PILOT_SAMPLE_SIZE})`
  );
}

main().catch((error) => {
  logger.error(`03_merge_sources failed: ${(error as Error).stack ?? error}`);
  process.exitCode = 1;
});
