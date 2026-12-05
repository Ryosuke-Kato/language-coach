import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireIdentity } from "../../../../../cursor/identity";
import { DEMO_QUIZ } from "@/lib/mockData";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";

export const maxDuration = 60;

const isDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.GEMINI_API_KEY;

const ALLOWED_LANGUAGES = ["English", "French", "Spanish", "Japanese", "Mandarin", "Vietnamese"];
const ALLOWED_LEVELS = ["A1", "A2", "B1", "B2"];
const MAX_TRANSCRIPT_LENGTH = 3000;

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isDemo()) {
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json(DEMO_QUIZ);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
    const body = await req.json();
    const { transcript, language, level } = body;

    if (!ALLOWED_LANGUAGES.includes(language)) {
      return NextResponse.json({ error: "Invalid language" }, { status: 400 });
    }
    if (!ALLOWED_LEVELS.includes(level)) {
      return NextResponse.json({ error: "Invalid level" }, { status: 400 });
    }
    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
    }
    const safeTranscript = String(transcript).slice(0, MAX_TRANSCRIPT_LENGTH);

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction: `You are a language learning assessment expert. Create comprehension quiz questions entirely in ${language} for ${level} learners. Both the question text and all answer options must be written in ${language}.`,
      input: `Based on this ${language} transcript, create 5 multiple-choice comprehension questions written entirely in ${language}.

Transcript:
${safeTranscript}

Return JSON: { "questions": [{ "id": 1, "question": "...", "options": ["A","B","C","D"], "correctIndex": 0 }] }
Important: every question and every option must be in ${language}.`,
      response_format: { type: "text", mime_type: "application/json" },
      store: false,
    });

    const data = JSON.parse(interaction.output_text ?? "{}");
    return NextResponse.json(data, {
      headers: { "cache-control": "private, no-store" },
    });
  } catch (err: unknown) {
    console.error("Quiz generation error:", err);
    if (isQuotaError(err)) return NextResponse.json(QUOTA_EXCEEDED_BODY, { status: 429 });
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
