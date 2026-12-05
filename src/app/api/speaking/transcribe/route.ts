import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireIdentity } from "../../../../../cursor/identity";
import { DEMO_TRANSCRIPT } from "@/lib/mockData";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";

export const maxDuration = 60;

const isDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.GEMINI_API_KEY;

const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isDemo()) {
    await new Promise((r) => setTimeout(r, 1500));
    return NextResponse.json({ transcript: DEMO_TRANSCRIPT, detectedLanguage: "English" });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file" }, { status: 400 });
    }
    if (audioFile.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: "Audio file too large (max 10 MB)" }, { status: 413 });
    }

    const bytes = await audioFile.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mimeType = audioFile.type || "audio/webm";

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: [
        { type: "audio", data: base64, mime_type: mimeType },
        { type: "text", text: `Transcribe exactly what is said in this audio recording. Auto-detect the language being spoken.\nReturn JSON: { "transcript": "...", "detectedLanguage": "French" }\nUse the full English name for the language (e.g. "French", "Spanish", "Japanese", "Mandarin", "Vietnamese", "English").` },
      ],
      response_format: { type: "text", mime_type: "application/json" },
      store: false,
    });

    const data = JSON.parse(interaction.output_text ?? "{}");
    return NextResponse.json(
      { transcript: data.transcript ?? "", detectedLanguage: data.detectedLanguage ?? "Unknown" },
      { headers: { "cache-control": "private, no-store" } }
    );
  } catch (err: unknown) {
    console.error("Transcription error:", err);
    if (isQuotaError(err)) return NextResponse.json(QUOTA_EXCEEDED_BODY, { status: 429 });
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
