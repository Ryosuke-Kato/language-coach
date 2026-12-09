import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireIdentity } from "../../../../../../cursor/identity";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";
import { pickRandomScenario } from "@/data/exams";
import type { ExamType, ExamLevel } from "@/types";

export const maxDuration = 60;

const isDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.GEMINI_API_KEY;

const ALLOWED_EXAMS: ExamType[] = ["tcf", "francisation-qc"];
const ALLOWED_LEVELS: ExamLevel[] = ["B2", "4", "5"];

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isDemo()) {
    await new Promise((r) => setTimeout(r, 1000));
    return NextResponse.json(DEMO_SCENARIO_INSTRUCTION);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
    const body = await req.json();
    const { exam, level } = body as { exam: ExamType; level: ExamLevel };

    if (!ALLOWED_EXAMS.includes(exam)) {
      return NextResponse.json({ error: "Invalid exam" }, { status: 400 });
    }
    if (!ALLOWED_LEVELS.includes(level)) {
      return NextResponse.json({ error: "Invalid level" }, { status: 400 });
    }

    const seed = pickRandomScenario(exam, level);
    if (!seed) {
      return NextResponse.json({ error: "No scenarios available for this exam/level" }, { status: 404 });
    }

    const examLabel = exam === "tcf"
      ? `TCF (Test de Connaissance du Français) niveau ${level}`
      : `Francisation du Québec — Niveau ${level}`;

    const numTurns = seed.numTurns;
    const turnDesc =
      numTurns === 1
        ? "1 tour de parole (monologue)"
        : `${numTurns} tours de parole (dialogue avec l'examinateur)`;

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction:
        `Tu es un concepteur d'exercices pour l'examen ${examLabel}. ` +
        `Tu génères des instructions d'exercices de production orale réalistes et détaillées en français.`,
      input:
        `Génère un exercice de production orale à partir de ce scénario:\n\n` +
        `Titre: ${seed.title}\n` +
        `Type: ${seed.taskType}\n` +
        `Sujet: ${seed.topic}\n` +
        `Rôle de l'examinateur: ${seed.examinerRole}\n` +
        `Situation de départ: ${seed.situationSeed}\n` +
        `Fonctions langagières clés: ${seed.keyFunctions.join(", ")}\n` +
        `Nombre de tours: ${turnDesc}\n\n` +
        `Génère:\n` +
        `1. "instruction": Une instruction claire (3-4 phrases) expliquant exactement ce que l'étudiant doit faire. Commence par "Dans cet exercice, ...". Inclus le contexte et les attentes.\n` +
        `2. "examinerTurns": Un tableau de ${numTurns} répliques de l'examinateur (en ordre), naturelles et adaptées à l'examen ${examLabel}.\n\n` +
        `Retourne exactement ce JSON (rien d'autre):\n` +
        `{"instruction": "...", "examinerTurns": ["...", ...]}\n`,
      response_format: { type: "text", mime_type: "application/json" },
      store: false,
    });

    const generated = JSON.parse(interaction.output_text ?? "{}");

    return NextResponse.json({
      scenarioId: seed.id,
      exam,
      level,
      taskType: seed.taskType,
      title: seed.title,
      instruction: generated.instruction ?? seed.situationSeed,
      examinerRole: seed.examinerRole,
      examinerTurns: generated.examinerTurns ?? [seed.situationSeed],
      durationPerTurnSeconds: seed.durationPerTurnSeconds,
    });
  } catch (err: unknown) {
    console.error("Exam scenario error:", err);
    if (isQuotaError(err)) return NextResponse.json(QUOTA_EXCEEDED_BODY, { status: 429 });
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Demo fallback
const DEMO_SCENARIO_INSTRUCTION = {
  scenarioId: "tcf-b2-i02",
  exam: "tcf",
  level: "B2",
  taskType: "interaction",
  title: "Entretien d'embauche dans une entreprise française",
  instruction:
    "Dans cet exercice, vous simulez un entretien d'embauche pour un poste de chargé(e) de communication dans une PME française. " +
    "Présentez votre parcours, vos motivations et vos compétences. Répondez aux questions du recruteur en vous exprimant clairement et avec confiance. " +
    "Utilisez un registre professionnel et adaptez votre discours au contexte d'une entreprise française. " +
    "Cet exercice comporte 3 tours de parole : une présentation, une question sur votre expérience, et une question de mise en situation.",
  examinerRole: "Responsable RH d'une entreprise française",
  examinerTurns: [
    "Bonjour, merci de vous être déplacé(e). Pour commencer, pouvez-vous vous présenter brièvement et m'expliquer pourquoi ce poste vous intéresse ?",
    "C'est intéressant. Pouvez-vous me donner un exemple concret d'une situation où vous avez dû gérer un projet de communication en équipe, et quel a été votre rôle ?",
    "Dernière question : imaginez que vous devez présenter un nouveau produit à des clients internationaux avec un budget limité. Quelle approche adopteriez-vous ?",
  ],
  durationPerTurnSeconds: 90,
};
