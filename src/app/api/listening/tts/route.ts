import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireIdentity } from "../../../../../cursor/identity";
import type { Language } from "@/types";

// TTS synthesis can be slow for long transcripts.
export const maxDuration = 60;

const isDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.GEMINI_API_KEY;

// Max characters sent to TTS (B2 ~250 words ≈ 1800 chars; allow up to ~3 min of content)
const MAX_TTS_CHARS = 4000;

// Voices that work well per language (all Gemini 3.8 TTS voices are multilingual;
// these choices set character/timbre while the text drives the language)
const VOICE_BY_LANGUAGE: Record<Language, string> = {
  English: "Charon",
  French: "Aoede",
  Spanish: "Laomedeia",
  Japanese: "Kore",
  Mandarin: "Algieba",
  Vietnamese: "Leda",
};

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isDemo()) {
    // Demo mode: return empty so the UI falls back to Web Speech API
    return NextResponse.json({ audio: null });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { apiVersion: "v1beta" },
    });

    const body = await req.json();
    const { transcript, language } = body as { transcript: string; language: Language };

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
    }
    const text = String(transcript).slice(0, MAX_TTS_CHARS);
    const voice = VOICE_BY_LANGUAGE[language] ?? "Charon";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const interaction = await (ai.interactions.create as any)({
      model: "gemini-3.8-flash-tts",
      input: [
        {
          type: "user_input",
          content: [
            {
              type: "text",
              text,
              annotations: [
                {
                  type: "speech_metadata",
                  style: "clear, natural, and appropriate for language learners",
                },
              ],
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [{ voice }],
      },
      store: false,
    });

    const outputAudio = interaction?.output_audio;
    if (!outputAudio?.data) {
      return NextResponse.json({ error: "No audio generated" }, { status: 500 });
    }

    return NextResponse.json(
      { audio: outputAudio.data, mimeType: outputAudio.mime_type ?? "audio/wav" },
      { headers: { "cache-control": "private, no-store" } }
    );
  } catch (err: unknown) {
    console.error("TTS error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
