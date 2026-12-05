import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireIdentity } from "../../../../../cursor/identity";
import { DEMO_FEEDBACK } from "@/lib/mockData";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";

export const maxDuration = 60;

const isDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.GEMINI_API_KEY;

const MAX_TRANSCRIPT_LENGTH = 3000;

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isDemo()) {
    await new Promise((r) => setTimeout(r, 1800));
    return NextResponse.json({ ...DEMO_FEEDBACK, detectedLanguage: "English" });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
    const body = await req.json();
    const { transcript, detectedLanguage } = body;

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
    }
    const safeTranscript = String(transcript).slice(0, MAX_TRANSCRIPT_LENGTH);
    const language = detectedLanguage && typeof detectedLanguage === "string"
      ? detectedLanguage
      : "the detected language";

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction: `You are a professional language coach analyzing a spoken conversation. Infer the speakers' proficiency level from the transcript itself, then provide constructive, encouraging feedback. If the language spoken differs from what was declared, note it.`,
      input: `Analyze this conversation. Declared language: ${language}.
Infer the learner level from vocabulary and grammar complexity (A1/A2/B1/B2/C1/C2).
Also confirm or correct the actual language spoken in the transcript.

Transcript:
${safeTranscript}

Return JSON:
{
  "overallScore": 78,
  "detectedLanguage": "French",
  "summary": "One encouraging summary sentence",
  "points": [
    { "category": "grammar", "title": "...", "detail": "...", "positive": true },
    { "category": "vocabulary", "title": "...", "detail": "...", "positive": true },
    { "category": "fluency", "title": "...", "detail": "...", "positive": false },
    { "category": "pronunciation", "title": "...", "detail": "...", "positive": false }
  ],
  "quizQuestions": [
    { "id": 1, "question": "...", "options": ["A","B","C","D"], "correctIndex": 0 }
  ]
}

Include 4-6 feedback points and 3 quiz questions.`,
      response_format: { type: "text", mime_type: "application/json" },
      store: false,
    });

    const data = JSON.parse(interaction.output_text ?? "{}");
    return NextResponse.json(data, {
      headers: { "cache-control": "private, no-store" },
    });
  } catch (err: unknown) {
    console.error("Feedback generation error:", err);
    if (isQuotaError(err)) return NextResponse.json(QUOTA_EXCEEDED_BODY, { status: 429 });
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
