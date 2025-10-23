import type { DataSource } from "@prisma/client";

export const PERSON_NUMBER_CODES = [
  "1s",
  "2s",
  "3s",
  "1p",
  "2p",
  "3p",
] as const;

const INDICATIVE_TENSES = ["present", "preterite", "imperfect", "future", "conditional"] as const;
const SUBJUNCTIVE_TENSES = ["present", "imperfect_ra", "imperfect_se", "future"] as const;

const buildFiniteSlots = (mood: string, tenses: readonly string[]) =>
  tenses.flatMap((tense) =>
    PERSON_NUMBER_CODES.map((personNumber) => `${mood}_${tense}_${personNumber}` as const)
  );

export const INDICATIVE_SLOTS = buildFiniteSlots("indicative", INDICATIVE_TENSES);
export const SUBJUNCTIVE_SLOTS = buildFiniteSlots("subjunctive", SUBJUNCTIVE_TENSES);

export const IMPERATIVE_SLOTS = [
  "imperative_affirmative_2s",
  "imperative_affirmative_3s",
  "imperative_affirmative_1p",
  "imperative_affirmative_2p",
  "imperative_affirmative_3p",
  "imperative_negative_2s",
  "imperative_negative_3s",
  "imperative_negative_1p",
  "imperative_negative_2p",
  "imperative_negative_3p",
] as const;

export const NON_FINITE_SLOTS = [
  "nonfinite_infinitive",
  "nonfinite_gerund",
  "nonfinite_past_participle",
] as const;

export const STANDARD_VERB_SLOTS = [
  ...INDICATIVE_SLOTS,
  ...SUBJUNCTIVE_SLOTS,
  ...IMPERATIVE_SLOTS,
  ...NON_FINITE_SLOTS,
] as const;

export type VerbSlot = (typeof STANDARD_VERB_SLOTS)[number];

export interface LemmaSourceInput {
  dataset: DataSource;
  sourceLemmaId?: string | null;
  metadata?: Record<string, unknown>;
}

export interface VerbLemmaInput {
  lemma: string;
  englishGloss?: string | null;
  frequencyRank?: number | null;
  pilotSample?: boolean;
  sources?: LemmaSourceInput[];
}

export interface VerbFormInput {
  slot: VerbSlot | string;
  form: string;
  source: DataSource;
  confidence?: number | null;
  features?: Record<string, unknown>;
  isComplete?: boolean;
}

export interface VerbFormUpsertResult {
  created: number;
  updated: number;
}

export const DEFAULT_PARADIGM_EXPECTED_SLOTS = STANDARD_VERB_SLOTS;
