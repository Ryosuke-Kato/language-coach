import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireIdentity } from "../../../../../cursor/identity";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";

export const maxDuration = 60;

const isDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.GEMINI_API_KEY;

const DEMO_TOPICS = [
  "Café Life",
  "Food & Drinks",
  "Morning Routine",
  "Social Spaces",
  "Urban Daily Life",
];

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isDemo()) {
    await new Promise((r) => setTimeout(r, 1200));
    return NextResponse.json({ topics: DEMO_TOPICS });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
    const formData = await req.formData();
    const image = formData.get("image") as File | null;
    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const mimeType = image.type || "image/jpeg";
    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      return NextResponse.json({ error: "Unsupported image type" }, { status: 400 });
    }
    if (image.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Image too large (max 5 MB)" }, { status: 413 });
    }

    const bytes = await image.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: [
        { type: "image", data: base64, mime_type: mimeType },
        { type: "text", text: `Identify 4–6 specific topics or keywords visible in this image that could serve as language learning conversation topics (e.g. places, activities, objects, situations). Be concise — 1–4 words each.\nReturn JSON: { "topics": ["...", "..."] }` },
      ],
      response_format: { type: "text", mime_type: "application/json" },
      store: false,
    });

    const data = JSON.parse(interaction.output_text ?? "{}");
    return NextResponse.json(
      { topics: data.topics ?? [] },
      { headers: { "cache-control": "private, no-store" } }
    );
  } catch (err: unknown) {
    console.error("Image analysis error:", err);
    if (isQuotaError(err)) return NextResponse.json(QUOTA_EXCEEDED_BODY, { status: 429 });
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
