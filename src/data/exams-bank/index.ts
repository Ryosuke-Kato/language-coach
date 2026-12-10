/**
 * Option-B scenario bank — folder-per-exam structure.
 * All scenarios are fully pre-written: no AI call is needed to load them.
 *
 * The legacy Option-C seeds live at src/data/exams/ and are kept for backup;
 * they are no longer imported by the application.
 */

import type { ExamType, ExamLevel, ExamScenarioBanked } from "@/types";
import TCF_B2 from "./tcf/b2";
import QC_LEVEL4 from "./francisation-qc/level4";
import QC_LEVEL5 from "./francisation-qc/level5";

const BANKS: Record<string, ExamScenarioBanked[]> = {
  "tcf:B2": TCF_B2,
  "francisation-qc:4": QC_LEVEL4,
  "francisation-qc:5": QC_LEVEL5,
};

export function getBankedScenarios(exam: ExamType, level: ExamLevel): ExamScenarioBanked[] {
  return BANKS[`${exam}:${level}`] ?? [];
}

export function pickBankedScenario(exam: ExamType, level: ExamLevel): ExamScenarioBanked | null {
  const bank = getBankedScenarios(exam, level);
  if (bank.length === 0) return null;
  return bank[Math.floor(Math.random() * bank.length)];
}

/** Exam metadata (labels, available levels) — shared between pages and the API. */
export { EXAM_META } from "@/data/exams";
