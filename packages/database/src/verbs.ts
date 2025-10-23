import { DataSource, ParadigmStatus, type VerbForm } from "@prisma/client";

import { prisma, type PrismaTx } from "./client";
import {
  DEFAULT_PARADIGM_EXPECTED_SLOTS,
  type LemmaSourceInput,
  type VerbFormInput,
  type VerbFormUpsertResult,
  type VerbLemmaInput,
  type VerbSlot,
  STANDARD_VERB_SLOTS,
} from "./types";

const STANDARD_SLOT_SET = new Set<string>(STANDARD_VERB_SLOTS);

const normalize = (value: string) => value.normalize("NFC").trim();

const getClient = (tx?: PrismaTx) => tx ?? prisma;

const lemmaWhere = (lemma: string) => ({
  lemma: normalize(lemma),
});

export const isStandardSlot = (slot: string): slot is VerbSlot =>
  STANDARD_SLOT_SET.has(slot);

export async function upsertVerbLemma(
  input: VerbLemmaInput,
  tx?: PrismaTx
) {
  const client = getClient(tx);
  const lemmaValue = normalize(input.lemma);

  const lemmaRecord = await client.verbLemma.upsert({
    where: lemmaWhere(lemmaValue),
    update: {
      englishGloss: input.englishGloss ?? undefined,
      frequencyRank: input.frequencyRank ?? undefined,
      pilotSample: input.pilotSample ?? undefined,
    },
    create: {
      lemma: lemmaValue,
      englishGloss: input.englishGloss ?? null,
      frequencyRank: input.frequencyRank ?? null,
      pilotSample: Boolean(input.pilotSample),
    },
  });

  if (input.sources?.length) {
    await syncLemmaSources(lemmaRecord.id, input.sources, client);
  }

  return lemmaRecord;
}

async function syncLemmaSources(
  lemmaId: string,
  sources: LemmaSourceInput[],
  tx: PrismaTx
) {
  for (const source of sources) {
    await tx.lemmaSource.upsert({
      where: {
        lemmaId_dataset_sourceLemmaId: {
          lemmaId,
          dataset: source.dataset,
          sourceLemmaId: source.sourceLemmaId ?? null,
        },
      },
      update: {
        metadata: source.metadata ?? undefined,
      },
      create: {
        lemmaId,
        dataset: source.dataset,
        sourceLemmaId: source.sourceLemmaId ?? null,
        metadata: source.metadata ?? null,
      },
    });
  }
}

export async function upsertVerbForms(
  lemmaId: string,
  forms: VerbFormInput[],
  tx?: PrismaTx
): Promise<VerbFormUpsertResult> {
  const client = getClient(tx);
  let created = 0;
  let updated = 0;

  for (const form of forms) {
    const slot = form.slot;
    const normalizedForm = normalize(form.form);
    if (!normalizedForm.length) {
      continue;
    }

    const result = await client.verbForm.upsert({
      where: {
        lemmaId_slot_source: {
          lemmaId,
          slot,
          source: form.source,
        },
      },
      update: {
        form: normalizedForm,
        normalizedForm,
        confidence: form.confidence ?? undefined,
        features: form.features ?? undefined,
        isComplete:
          form.isComplete ??
          (isStandardSlot(slot) ? true : undefined),
      },
      create: {
        lemmaId,
        slot,
        form: normalizedForm,
        normalizedForm,
        source: form.source,
        confidence: form.confidence ?? null,
        features: form.features ?? null,
        isComplete:
          form.isComplete ?? isStandardSlot(slot),
      },
    });

    if (result.createdAt.getTime() === result.updatedAt.getTime()) {
      created += 1;
    } else {
      updated += 1;
    }
  }

  return { created, updated };
}

export interface ParadigmSnapshot {
  formMap: Record<string, string | null>;
  slotCount: number;
  status: ParadigmStatus;
}

export async function ensureVerbParadigm(
  lemmaId: string,
  expectedSlots: readonly string[] = DEFAULT_PARADIGM_EXPECTED_SLOTS,
  tx?: PrismaTx
) {
  const client = getClient(tx);

  return client.verbParadigm.upsert({
    where: { lemmaId },
    update: {
      slotCount: expectedSlots.length,
    },
    create: {
      lemmaId,
      status: ParadigmStatus.pending,
      formMap: Object.fromEntries(
        expectedSlots.map((slot) => [slot, null])
      ),
      slotCount: expectedSlots.length,
    },
  });
}

export async function refreshParadigmFromForms(
  lemmaId: string,
  tx?: PrismaTx
): Promise<ParadigmSnapshot> {
  const client = getClient(tx);
  const forms = await client.verbForm.findMany({
    where: { lemmaId },
  });

  const formMap = Object.fromEntries(
    DEFAULT_PARADIGM_EXPECTED_SLOTS.map((slot) => [slot, null] as const)
  );

  for (const form of forms) {
    formMap[form.slot] = form.normalizedForm;
  }

  const completedSlots = Object.values(formMap).filter(Boolean).length;
  const status =
    completedSlots === DEFAULT_PARADIGM_EXPECTED_SLOTS.length
      ? ParadigmStatus.filled
      : completedSlots > 0
      ? ParadigmStatus.needs_review
      : ParadigmStatus.pending;

  const record = await client.verbParadigm.upsert({
    where: { lemmaId },
    update: {
      status,
      formMap,
      slotCount: DEFAULT_PARADIGM_EXPECTED_SLOTS.length,
    },
    create: {
      lemmaId,
      status,
      formMap,
      slotCount: DEFAULT_PARADIGM_EXPECTED_SLOTS.length,
    },
  });

  return {
    formMap,
    slotCount: record.slotCount,
    status: record.status,
  };
}

export async function listVerbsNeedingParadigmFill(
  limit: number,
  tx?: PrismaTx
) {
  const client = getClient(tx);

  return client.verbLemma.findMany({
    where: {
      paradigm: {
        OR: [
          { status: ParadigmStatus.pending },
          { status: ParadigmStatus.needs_review },
        ],
      },
    },
    take: limit,
    orderBy: { frequencyRank: "asc" },
    include: {
      paradigm: true,
    },
  });
}

export interface LemmaSeedPayload {
  lemma: VerbLemmaInput;
  forms: VerbFormInput[];
  sources?: LemmaSourceInput[];
}

export async function seedLemmaWithForms(payload: LemmaSeedPayload) {
  return prisma.$transaction(async (tx) => {
    const lemma = await upsertVerbLemma(
      {
        ...payload.lemma,
        sources: payload.sources ?? payload.lemma.sources,
      },
      tx
    );

    const result = await upsertVerbForms(lemma.id, payload.forms, tx);
    await ensureVerbParadigm(lemma.id, DEFAULT_PARADIGM_EXPECTED_SLOTS, tx);
    await refreshParadigmFromForms(lemma.id, tx);

    return {
      lemma,
      forms: result,
    };
  });
}

export function buildStandardSlot(
  mood: "indicative" | "subjunctive" | "imperative",
  tense: string,
  personNumber: string
): string {
  return `${mood}_${tense}_${personNumber}`;
}

export function formFromRecord(record: VerbForm) {
  return {
    slot: record.slot,
    form: record.form,
    source: record.source,
    confidence: record.confidence,
    features: record.features,
  };
}

export function sourceFromDataset(dataset: string): DataSource {
  const normalized = dataset.toUpperCase();
  if (normalized.includes("WIK")) {
    return DataSource.WIKTEXTRACT;
  }
  if (normalized.includes("UNI")) {
    return DataSource.UNIMORPH;
  }
  return DataSource.MANUAL;
}
