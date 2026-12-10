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
      ? `TCF niveau ${level}`
      : `Francisation du Québec Niveau ${level}`;

    const numTurns = seed.numTurns;

    // Ask Gemini only for the examiner turns — the instruction comes straight
    // from the seed, so the AI output is small and fast (1-3 short sentences).
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction:
        `Tu es examinateur pour l'examen ${examLabel}. Génère ${numTurns} réplique(s) naturelle(s) en français.`,
      input:
        `Scénario: ${seed.title}\n` +
        `Rôle: ${seed.examinerRole}\n` +
        `Situation: ${seed.situationSeed}\n\n` +
        `Génère exactement ${numTurns} réplique(s) d'examinateur pour lancer et guider la conversation.\n` +
        `Retourne uniquement ce JSON: {"examinerTurns": ["...", ...]}\n`,
      response_format: { type: "text", mime_type: "application/json" },
      store: false,
    });

    const generated = JSON.parse(interaction.output_text ?? "{}");

    // Build instruction from the seed — no extra AI call needed.
    const instruction =
      `Dans cet exercice, vous allez pratiquer une situation de type « ${seed.taskType} » ` +
      `pour l'examen ${examLabel}. ${seed.situationSeed} ` +
      `Utilisez les fonctions langagières suivantes : ${seed.keyFunctions.join(", ")}.`;

    return NextResponse.json({
      scenarioId: seed.id,
      exam,
      level,
      taskType: seed.taskType,
      title: seed.title,
      instruction,
      examinerRole: seed.examinerRole,
      examinerTurns: (generated.examinerTurns as string[]) ?? [seed.situationSeed],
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
