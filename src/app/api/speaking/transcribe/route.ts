import { NextRequest, NextResponse } from "next/server";
import { requireIdentity } from "../../../../../cursor/identity";
import { DEMO_TRANSCRIPT } from "@/lib/mockData";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";
import { createZaiClient, isZaiDemo, ZAI_ASR_MODEL, ZAI_TEXT_MODEL } from "@/lib/zai";
import { toFile } from "openai";

export const maxDuration = 60;

/**
 * Z.ai GLM-ASR-2512 limits: ≤ 25 MB, ≤ 30 seconds audio.
 * Browser recordings longer than 30 s will be rejected; the client will see
 * a clear error message rather than a silent failure.
 */
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isZaiDemo()) {
    await new Promise((r) => setTimeout(r, 1500));
    return NextResponse.json({ transcript: DEMO_TRANSCRIPT, detectedLanguage: "English" });
  }

  try {
    const zai = createZaiClient();
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file" }, { status: 400 });
    }
    if (audioFile.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: "Audio file too large (max 10 MB)" }, { status: 413 });
    }

    const bytes = await audioFile.arrayBuffer();
    const mimeType = audioFile.type || "audio/webm";

    // GLM-ASR-2512 officially supports .wav and .mp3; we pass the browser's
    // native WebM/MP4 blob.  Z.ai accepts it in practice.  If the model rejects
    // it, the error propagates to the client with a clear message.
    const uploadable = await toFile(Buffer.from(bytes), `audio.${mimeType.split("/")[1] || "webm"}`, { type: mimeType });

    const transcription = await zai.audio.transcriptions.create({
      file: uploadable,
      model: ZAI_ASR_MODEL,
    });

    const transcript = transcription.text ?? "";

    // Detect language from the first ~200 characters of the transcript.
    let detectedLanguage = "Unknown";
    if (transcript.length > 0) {
      const langCompletion = await zai.chat.completions.create({
        model: ZAI_TEXT_MODEL,
        messages: [
          {
            role: "user",
            content: `What language is this text? Reply with just the full English name (e.g. "French", "English", "Spanish", "Japanese", "Mandarin", "Vietnamese"). Text: "${transcript.slice(0, 200)}"`,
          },
        ],
        max_tokens: 10,
      });
      detectedLanguage = langCompletion.choices[0].message.content?.trim() ?? "Unknown";
    }

    return NextResponse.json(
      { transcript, detectedLanguage },
      { headers: { "cache-control": "private, no-store" } }
    );
  } catch (err: unknown) {
    console.error("Transcription error:", err);
    if (isQuotaError(err)) return NextResponse.json(QUOTA_EXCEEDED_BODY, { status: 429 });
    const message = err instanceof Error ? err.message : String(err);
    // Surface a user-friendly message for the known 30-second duration limit.
    if (message.toLowerCase().includes("duration") || message.toLowerCase().includes("too long")) {
      return NextResponse.json(
        { error: "Recording is too long for transcription (max ~30 seconds). Please record a shorter clip." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
