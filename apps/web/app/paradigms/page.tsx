import Link from "next/link";
import { prisma } from "@spanish/database";
import { ParadigmStatus } from "@prisma/client";

const STATUS_LABELS: Record<ParadigmStatus, string> = {
  [ParadigmStatus.pending]: "Pending",
  [ParadigmStatus.needs_review]: "Needs review",
  [ParadigmStatus.filled]: "Filled",
};

const STATUS_BADGE: Record<ParadigmStatus, string> = {
  [ParadigmStatus.pending]: "bg-amber-100 text-amber-800",
  [ParadigmStatus.needs_review]: "bg-sky-100 text-sky-800",
  [ParadigmStatus.filled]: "bg-emerald-100 text-emerald-800",
};

export default async function ParadigmsPage() {
  const lemmas = await prisma.verbLemma.findMany({
    orderBy: [{ pilotSample: "desc" }, { frequencyRank: "asc" }],
    include: {
      paradigm: true,
    },
    take: 200,
  });

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold text-zinc-900">
          Spanish Verb Paradigms
        </h1>
        <p className="text-zinc-600">
          Browse the lemmas seeded from Wiktextract and UniMorph. Use this view to
          spot gaps before exporting the full 10k verb dataset.
        </p>
        <p className="text-xs text-zinc-500">
          Data sources: Wiktextract (CC BY-SA 3.0) and UniMorph (CC BY-SA 3.0).
          Additional completions generated with OpenAI GPT-5 Chat at temperature 0
          using schema-enforced responses.
        </p>
      </header>

      <div className="overflow-hidden rounded-xl border border-zinc-200 shadow-sm">
        <table className="min-w-full divide-y divide-zinc-200 bg-white">
          <thead className="bg-zinc-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Lemma
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                English Gloss
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Filled Slots
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {lemmas.map((lemma) => {
              const status = lemma.paradigm?.status ?? ParadigmStatus.pending;
              const formMap = (lemma.paradigm?.formMap ?? {}) as Record<string, string | null>;
              const filledCount = Object.values(formMap).filter(Boolean).length;
              const slotCount = lemma.paradigm?.slotCount ?? 0;

              return (
                <tr key={lemma.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/paradigms/${encodeURIComponent(lemma.lemma)}`}
                      className="font-medium text-orange-600 hover:underline"
                    >
                      {lemma.lemma}
                    </Link>
                    {lemma.pilotSample ? (
                      <span className="ml-2 inline-block rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                        Pilot
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600">
                    {lemma.englishGloss ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_BADGE[status]}`}>
                      {STATUS_LABELS[status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600">
                    {filledCount}/{slotCount || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
