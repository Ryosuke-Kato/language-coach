import { NextRequest, NextResponse } from "next/server";
import { requireIdentity } from "../../../../../cursor/identity";
import { createZaiClient, isZaiDemo, ZAI_TTS_MODEL, ZAI_TTS_VOICE, ZAI_TTS_MAX_CHARS } from "@/lib/zai";
import type { Language } from "@/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isZaiDemo()) {
    // Demo mode: return empty so the UI falls back to Web Speech API
    return NextResponse.json({ audio: null });
  }

  try {
    const zai = createZaiClient();
    const body = await req.json();
    const { transcript } = body as { transcript: string; language: Language };

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
    }

    // Z.ai TTS accepts at most ZAI_TTS_MAX_CHARS characters per request.
    const text = String(transcript).slice(0, ZAI_TTS_MAX_CHARS);

    const speechResponse = await zai.audio.speech.create({
      model: ZAI_TTS_MODEL,
      // The openai SDK type uses a voice union; cast to any because Z.ai uses
      // different voice names (tongtong, chuichui, etc.) from OpenAI's.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      voice: ZAI_TTS_VOICE as any,
      input: text,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      response_format: "wav" as any,
    });

    const buffer = Buffer.from(await speechResponse.arrayBuffer());
    const base64 = buffer.toString("base64");

    return NextResponse.json(
      { audio: base64, mimeType: "audio/wav" },
      { headers: { "cache-control": "private, no-store" } }
    );
  } catch (err: unknown) {
    console.error("TTS error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
