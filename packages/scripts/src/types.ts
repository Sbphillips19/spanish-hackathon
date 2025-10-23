import type { DataSource } from "@prisma/client";

import type { VerbFormInput } from "@spanish/database";

export interface WiktextractForm {
  form: string;
  source?: string;
  tags?: string[];
}

export interface WiktextractSense {
  glosses?: string[];
  raw_glosses?: string[];
}

export interface WiktextractVerb {
  word: string;
  pos?: string;
  lang_code?: string;
  lang?: string;
  senses?: WiktextractSense[];
  forms?: WiktextractForm[];
  frequency?: number;
  tags?: string[];
}

export interface UniMorphRow {
  lemma: string;
  form: string;
  features: string[];
}

export interface VerbSeedPayload {
  lemma: string;
  englishGloss?: string;
  frequencyRank?: number;
  pilotSample?: boolean;
  wiktextract?: WiktextractVerb;
  unimorphForms?: UniMorphRow[];
  forms: VerbFormInput[];
  sources: {
    dataset: DataSource;
    sourceLemmaId?: string;
    metadata?: Record<string, unknown>;
  }[];
}
