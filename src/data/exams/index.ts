import type { ExamType, ExamLevel, ExamScenario } from "@/types";
import TCF_B2 from "./tcf/b2-scenarios";
import QC_L4 from "./francisation-qc/level4-scenarios";
import QC_L5 from "./francisation-qc/level5-scenarios";

const SCENARIO_BANKS: Record<string, ExamScenario[]> = {
  "tcf:B2": TCF_B2,
  "francisation-qc:4": QC_L4,
  "francisation-qc:5": QC_L5,
};

export function getScenarios(exam: ExamType, level: ExamLevel): ExamScenario[] {
  return SCENARIO_BANKS[`${exam}:${level}`] ?? [];
}

export function pickRandomScenario(exam: ExamType, level: ExamLevel): ExamScenario | null {
  const bank = getScenarios(exam, level);
  if (bank.length === 0) return null;
  return bank[Math.floor(Math.random() * bank.length)];
}

export const EXAM_META: Record<ExamType, { label: string; description: string; levels: { value: ExamLevel; label: string }[] }> = {
  tcf: {
    label: "TCF — Test de Connaissance du Français",
    description:
      "Examen officiel de niveau de français aligné sur le CECR. " +
      "La production orale comprend un monologue, une interaction et un débat.",
    levels: [{ value: "B2", label: "Niveau B2 — Avancé" }],
  },
  "francisation-qc": {
    label: "Francisation du Québec",
    description:
      "Programme québécois d'intégration linguistique. Les situations de communication " +
      "sont ancrées dans la vie quotidienne et professionnelle au Québec.",
    levels: [
      { value: "4", label: "Niveau 4 — Communicatif de base (≈ A2–B1)" },
      { value: "5", label: "Niveau 5 — Communicatif avancé (≈ B1)" },
    ],
  },
};
