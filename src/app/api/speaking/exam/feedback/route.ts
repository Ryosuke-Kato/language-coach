import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireIdentity } from "../../../../../../cursor/identity";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";
import type { ExamType, ExamLevel, ExamTaskType } from "@/types";

export const maxDuration = 60;

const isDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.GEMINI_API_KEY;

const MAX_TRANSCRIPT_CHARS = 4000;

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isDemo()) {
    await new Promise((r) => setTimeout(r, 2000));
    return NextResponse.json(DEMO_EXAM_FEEDBACK);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
    const body = await req.json();
    const {
      exam,
      level,
      taskType,
      title,
      examinerTurns,
      userTranscripts,
    } = body as {
      exam: ExamType;
      level: ExamLevel;
      taskType: ExamTaskType;
      title: string;
      examinerTurns: string[];
      userTranscripts: string[];
    };

    if (!userTranscripts?.length) {
      return NextResponse.json({ error: "No transcripts provided" }, { status: 400 });
    }

    const examLabel = exam === "tcf"
      ? `TCF niveau ${level}`
      : `Francisation du Québec Niveau ${level}`;

    // Build conversation transcript
    const conversation = examinerTurns
      .map((turn, i) => {
        const userText = (userTranscripts[i] ?? "").slice(0, MAX_TRANSCRIPT_CHARS / examinerTurns.length);
        return `Examinateur : ${turn}\nÉtudiant(e) : ${userText || "[pas de réponse enregistrée]"}`;
      })
      .join("\n\n");

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction:
        `Tu es un évaluateur expert en ${examLabel}. Tu analyses des performances de production orale ` +
        `et fournis des évaluations précises, constructives et encourageantes en français.`,
      input:
        `Évalue la performance de production orale suivante.\n\n` +
        `Examen : ${examLabel}\n` +
        `Type de tâche : ${taskType}\n` +
        `Sujet : ${title}\n\n` +
        `Conversation :\n${conversation}\n\n` +
        `Évalue sur trois critères (score entier de 1 à 5 pour chacun) :\n` +
        `1. Fluidité et cohérence (rythme, hésitations, organisation des idées)\n` +
        `2. Ressources lexicales (étendue et pertinence du vocabulaire)\n` +
        `3. Étendue et correction grammaticales (variété des structures, précision)\n\n` +
        `Fournis aussi :\n` +
        `- Un bref commentaire général (2-3 phrases)\n` +
        `- Une réponse modèle : ce qu'un(e) candidat(e) fort(e) aurait dit pour l'ensemble de la tâche\n\n` +
        `Retourne exactement ce JSON (rien d'autre) :\n` +
        `{\n` +
        `  "scores": {"fluency": 1-5, "lexical": 1-5, "grammar": 1-5},\n` +
        `  "feedback": {\n` +
        `    "fluency": "commentaire sur la fluidité",\n` +
        `    "lexical": "commentaire sur le vocabulaire",\n` +
        `    "grammar": "commentaire sur la grammaire"\n` +
        `  },\n` +
        `  "overallComment": "commentaire général",\n` +
        `  "suggestedResponse": "réponse modèle complète"\n` +
        `}`,
      response_format: { type: "text", mime_type: "application/json" },
      store: false,
    });

    const result = JSON.parse(interaction.output_text ?? "{}");
    const scores = result.scores ?? { fluency: 3, lexical: 3, grammar: 3 };
    const avg = (scores.fluency + scores.lexical + scores.grammar) / 3;

    const bandEquivalent = computeBand(exam, level, avg);

    return NextResponse.json({
      scores,
      bandEquivalent,
      feedback: result.feedback ?? { fluency: "", lexical: "", grammar: "" },
      overallComment: result.overallComment ?? "",
      suggestedResponse: result.suggestedResponse ?? "",
    });
  } catch (err: unknown) {
    console.error("Exam feedback error:", err);
    if (isQuotaError(err)) return NextResponse.json(QUOTA_EXCEEDED_BODY, { status: 429 });
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function computeBand(exam: ExamType, level: ExamLevel, avg: number): string {
  if (exam === "tcf") {
    if (avg >= 4.5) return "C1";
    if (avg >= 3.5) return "B2";
    if (avg >= 2.5) return "B1";
    return "A2";
  }
  // Francisation QC
  const baseLevel = Number(level);
  if (avg >= 4.5) return `Niveau ${baseLevel + 1}`;
  if (avg >= 3.0) return `Niveau ${baseLevel}`;
  return `Niveau ${baseLevel - 1}`;
}

// Demo fallback
const DEMO_EXAM_FEEDBACK = {
  scores: { fluency: 4, lexical: 3, grammar: 4 },
  bandEquivalent: "B2",
  feedback: {
    fluency:
      "Votre expression est généralement fluide avec seulement quelques pauses hésitantes. " +
      "Vous organisez vos idées de façon logique et maintenez un rythme satisfaisant tout au long de la conversation.",
    lexical:
      "Vous utilisez un vocabulaire adéquat pour le niveau B2, mais avec une gamme encore limitée. " +
      "Essayez d'incorporer davantage d'expressions idiomatiques et de mots de liaison pour enrichir votre discours.",
    grammar:
      "Votre maîtrise grammaticale est bonne : vous utilisez correctement les temps du passé et les constructions relatives. " +
      "Quelques erreurs d'accord et de mode subjonctif sont à travailler pour atteindre un niveau C1.",
  },
  overallComment:
    "Très bonne performance d'ensemble ! Vous communiquez avec confiance et atteignez les objectifs de communication de niveau B2. " +
    "Avec un peu plus de travail sur la richesse lexicale, vous seriez prêt(e) pour un niveau C1.",
  suggestedResponse:
    "Bonjour, je m'appelle [prénom] et je suis ravi(e) de participer à cet entretien. " +
    "J'ai un parcours de cinq ans dans le domaine de la communication digitale, principalement au sein de PME innovantes. " +
    "Ce qui m'attire particulièrement dans ce poste, c'est l'opportunité de contribuer à la stratégie de marque d'une entreprise en pleine croissance. " +
    "J'ai géré des campagnes multicanal avec des budgets variés et j'ai développé une réelle expertise en gestion de communautés en ligne. " +
    "Je suis convaincu(e) que mes compétences correspondent aux besoins de votre équipe.",
};
