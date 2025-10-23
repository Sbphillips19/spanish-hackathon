import path from "node:path";

import { DataSource, ParadigmStatus } from "@prisma/client";
import { prisma } from "@spanish/database";

import { ensureDir, writeJson } from "./io";
import {
  PROCESSED_DATA_DIR,
  REPORTS_DIR,
  TARGET_VERB_COUNT,
  PILOT_SAMPLE_SIZE,
} from "./config";
import { logger } from "./logger";

const COVERAGE_PATH = path.join(REPORTS_DIR, "coverage.json");
const SUMMARY_PATH = path.join(PROCESSED_DATA_DIR, "coverage-summary.json");

async function main() {
  await ensureDir(REPORTS_DIR);
  await ensureDir(PROCESSED_DATA_DIR);

  const [lemmaCount, pilotCount, paradigms] = await Promise.all([
    prisma.verbLemma.count(),
    prisma.verbLemma.count({ where: { pilotSample: true } }),
    prisma.verbParadigm.findMany({
      select: {
        lemmaId: true,
        status: true,
        formMap: true,
        slotCount: true,
      },
    }),
  ]);

  const sourceCounts = await prisma.verbForm.groupBy({
    by: ["source"],
    _count: { _all: true },
  });

  const openaiCount = sourceCounts.find(
    (entry) => entry.source === DataSource.OPENAI_COMPLETION
  )?._count._all ?? 0;

  let missingForms = 0;
  let totalSlots = 0;
  let completedParadigms = 0;
  let needsReview = 0;
  let pending = 0;

  for (const paradigm of paradigms) {
    const forms = paradigm.formMap as Record<string, string | null>;
    const filled = Object.values(forms).filter(Boolean).length;
    totalSlots += paradigm.slotCount;
    missingForms += paradigm.slotCount - filled;

    if (paradigm.status === ParadigmStatus.filled) {
      completedParadigms += 1;
    } else if (paradigm.status === ParadigmStatus.needs_review) {
      needsReview += 1;
    } else {
      pending += 1;
    }
  }

  const coverage = {
    generatedAt: new Date().toISOString(),
    lemmaCount,
    pilotCount,
    targetVerbCount: TARGET_VERB_COUNT,
    pilotTarget: PILOT_SAMPLE_SIZE,
    paradigms: {
      total: paradigms.length,
      completed: completedParadigms,
      needsReview,
      pending,
    },
    forms: {
      totalSlots,
      missingForms,
      openaiGenerated: openaiCount,
    },
    sources: sourceCounts.map((entry) => ({
      source: entry.source,
      count: entry._count._all,
    })),
  };

  await writeJson(COVERAGE_PATH, coverage);
  await writeJson(SUMMARY_PATH, coverage);

  logger.info(
    `Coverage report generated with ${completedParadigms} completed paradigms and ${missingForms} missing forms.`
  );
}

main().catch((error) => {
  logger.error(`06_report_coverage failed: ${(error as Error).stack ?? error}`);
  process.exitCode = 1;
});
