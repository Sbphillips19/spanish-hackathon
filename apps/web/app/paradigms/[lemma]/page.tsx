import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma, STANDARD_VERB_SLOTS } from "@spanish/database";
import { AuditStatus, DataSource, ParadigmStatus } from "@prisma/client";

const STATUS_LABELS: Record<ParadigmStatus, string> = {
  [ParadigmStatus.pending]: "Pending",
  [ParadigmStatus.needs_review]: "Needs review",
  [ParadigmStatus.filled]: "Filled",
};

const SOURCE_LABELS: Record<DataSource, string> = {
  [DataSource.WIKTEXTRACT]: "Wiktextract",
  [DataSource.UNIMORPH]: "UniMorph",
  [DataSource.OPENAI_COMPLETION]: "OpenAI completion",
  [DataSource.OPENAI_AUDIT]: "OpenAI audit",
  [DataSource.MANUAL]: "Manual",
};

const SOURCE_BADGE: Record<DataSource, string> = {
  [DataSource.WIKTEXTRACT]: "bg-blue-100 text-blue-800",
  [DataSource.UNIMORPH]: "bg-purple-100 text-purple-800",
  [DataSource.OPENAI_COMPLETION]: "bg-emerald-100 text-emerald-800",
  [DataSource.OPENAI_AUDIT]: "bg-rose-100 text-rose-800",
  [DataSource.MANUAL]: "bg-zinc-100 text-zinc-800",
};

const AUDIT_STATUS_LABELS: Record<AuditStatus, string> = {
  [AuditStatus.pending]: "Pending",
  [AuditStatus.pass]: "Pass",
  [AuditStatus.changes_requested]: "Changes requested",
  [AuditStatus.rejected]: "Rejected",
};

const AUDIT_STATUS_BADGE: Record<AuditStatus, string> = {
  [AuditStatus.pending]: "bg-amber-100 text-amber-800",
  [AuditStatus.pass]: "bg-emerald-100 text-emerald-800",
  [AuditStatus.changes_requested]: "bg-sky-100 text-sky-800",
  [AuditStatus.rejected]: "bg-rose-100 text-rose-800",
};

type AuditIssue = {
  slot: string;
  description: string;
  severity?: string;
  recommendation?: string;
};

interface Params {
  params: {
    lemma: string;
  };
}

const titleCase = (value: string) =>
  value
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export default async function ParadigmDetailPage({ params }: Params) {
  const lemmaParam = decodeURIComponent(params.lemma);
  const lemmaRecord = await prisma.verbLemma.findUnique({
    where: { lemma: lemmaParam },
    include: {
      paradigm: true,
      forms: true,
      audits: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      sources: true,
    },
  });

  if (!lemmaRecord) {
    notFound();
  }

  const formMap = new Map<string, { form: string; source: DataSource }[]>();
  for (const slot of STANDARD_VERB_SLOTS) {
    formMap.set(slot, []);
  }

  for (const form of lemmaRecord.forms) {
    const entry = formMap.get(form.slot) ?? [];
    entry.push({ form: form.form, source: form.source });
    formMap.set(form.slot, entry);
  }

  const status = lemmaRecord.paradigm?.status ?? ParadigmStatus.pending;
  const formProgress = {
    filled:
      lemmaRecord.paradigm?.formMap
        ? Object.values(lemmaRecord.paradigm.formMap as Record<string, string | null>).filter(
            Boolean
          ).length
        : 0,
    total: lemmaRecord.paradigm?.slotCount ?? STANDARD_VERB_SLOTS.length,
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/paradigms"
            className="text-sm font-medium text-orange-600 hover:underline"
          >
            ← Back to paradigms
          </Link>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-900">
            {lemmaRecord.lemma}
          </h1>
          <p className="text-zinc-600">
            {lemmaRecord.englishGloss ?? "No English gloss available."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-zinc-500">
            <span>
              Status:
              <span
                className={`ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                  status === ParadigmStatus.filled
                    ? "bg-emerald-100 text-emerald-800"
                    : status === ParadigmStatus.needs_review
                    ? "bg-sky-100 text-sky-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {STATUS_LABELS[status]}
              </span>
            </span>
            <span>
              Filled slots: {formProgress.filled}/{formProgress.total}
            </span>
            {lemmaRecord.frequencyRank ? (
              <span>Frequency rank: {lemmaRecord.frequencyRank}</span>
            ) : null}
            {lemmaRecord.pilotSample ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                Pilot cohort
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900">Inflection table</h2>
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-zinc-200">
            <thead className="bg-zinc-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Slot
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Forms
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {STANDARD_VERB_SLOTS.map((slot) => {
                const forms = formMap.get(slot) ?? [];
                return (
                  <tr key={slot}>
                    <td className="px-4 py-3 align-top text-sm font-medium text-zinc-700">
                      {titleCase(slot.replace(/_/g, " "))}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-600">
                      {forms.length ? (
                        <ul className="flex flex-wrap gap-2">
                          {forms.map((item, index) => (
                            <li
                              key={`${slot}-${item.source}-${index}`}
                              className="flex items-center gap-2"
                            >
                              <span className="rounded-md bg-zinc-100 px-2 py-1 text-zinc-800">
                                {item.form}
                              </span>
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${SOURCE_BADGE[item.source]}`}
                              >
                                {SOURCE_LABELS[item.source]}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="italic text-zinc-400">Missing</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900">Source datasets</h2>
        <div className="flex flex-wrap gap-2">
          {lemmaRecord.sources.map((source) => (
            <span
              key={source.id}
              className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${SOURCE_BADGE[source.dataset]}`}
            >
              {SOURCE_LABELS[source.dataset]}
            </span>
          ))}
          {lemmaRecord.sources.length === 0 ? (
            <p className="text-sm text-zinc-500">No citation metadata recorded.</p>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900">Recent audits</h2>
        {lemmaRecord.audits.length === 0 ? (
          <p className="text-sm text-zinc-500">No audits recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {lemmaRecord.audits.map((audit) => (
              <div
                key={audit.id}
                className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>{audit.createdAt.toLocaleString()}</span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${
                      AUDIT_STATUS_BADGE[audit.status]
                    }`}
                  >
                    {AUDIT_STATUS_LABELS[audit.status]}
                  </span>
                </div>
                {audit.summary ? (
                  <p className="mt-2 text-sm text-zinc-600">{audit.summary}</p>
                ) : null}
                {Array.isArray(audit.issues) && audit.issues.length ? (
                  <ul className="mt-3 space-y-2 text-sm text-zinc-600">
                    {(audit.issues as AuditIssue[]).map((issue, index) => {
                      const severityLabel = issue.severity
                        ? ` (${issue.severity})`
                        : "";
                      return (
                        <li key={`${issue.slot}-${index}`} className="rounded bg-rose-50 px-3 py-2">
                          <p className="font-medium text-rose-800">
                            {issue.slot}
                            {severityLabel}
                          </p>
                          <p className="text-rose-700">{issue.description}</p>
                          {issue.recommendation ? (
                            <p className="text-xs text-rose-600/80">
                              Recommendation: {issue.recommendation}
                            </p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
