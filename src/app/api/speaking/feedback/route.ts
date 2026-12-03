import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireIdentity } from "../../../../../cursor/identity";
import { DEMO_FEEDBACK } from "@/lib/mockData";

const isDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.GEMINI_API_KEY;

const ALLOWED_LEVELS = ["A1", "A2", "B1", "B2"];
const MAX_TRANSCRIPT_LENGTH = 3000;

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isDemo()) {
    await new Promise((r) => setTimeout(r, 1800));
    return NextResponse.json({ ...DEMO_FEEDBACK, detectedLanguage: "English" });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const body = await req.json();
    const { transcript, detectedLanguage, level } = body;

    if (!ALLOWED_LEVELS.includes(level)) {
      return NextResponse.json({ error: "Invalid level" }, { status: 400 });
    }
    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
    }
    const safeTranscript = String(transcript).slice(0, MAX_TRANSCRIPT_LENGTH);
    const language = detectedLanguage && typeof detectedLanguage === "string"
      ? detectedLanguage
      : "the detected language";

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction: `You are a professional language coach analyzing a conversation by ${level} learners. Provide constructive, encouraging feedback. If the transcript language differs from what was declared, note it.`,
      input: `Analyze this conversation. Declared language: ${language}. Level: ${level}.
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
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
