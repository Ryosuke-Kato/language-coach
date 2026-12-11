import { NextRequest, NextResponse } from "next/server";
import { requireIdentity } from "../../../../../cursor/identity";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";
import { createZaiClient, isZaiDemo, ZAI_VISION_MODEL } from "@/lib/zai";

export const maxDuration = 60;

const DEMO_TOPICS = [
  "Café Life",
  "Food & Drinks",
  "Morning Routine",
  "Social Spaces",
  "Urban Daily Life",
];

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
// Z.ai GLM-5.3-flash vision accepts only jpg/jpeg/png (no webp/gif).
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png"];

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isZaiDemo()) {
    await new Promise((r) => setTimeout(r, 1200));
    return NextResponse.json({ topics: DEMO_TOPICS });
  }

  try {
    const zai = createZaiClient();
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
    const dataUrl = `data:${mimeType};base64,${base64}`;

    // GLM-5.3-flash always has thinking enabled. Without a reasoning_effort
    // override it defaults to "max" which can exceed the 60-second serverless
    // budget for a simple keyword extraction task.  "low" keeps it to a few
    // seconds while still being accurate enough for topic suggestions.
    const completion = await zai.chat.completions.create({
      model: ZAI_VISION_MODEL,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      reasoning_effort: "low" as any,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: dataUrl },
            },
            {
              type: "text",
              text: `Identify 4–6 specific topics or keywords visible in this image that could serve as language learning conversation topics (e.g. places, activities, objects, situations). Be concise — 1–4 words each.\nReturn JSON: { "topics": ["...", "..."] }`,
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
    });

    const data = JSON.parse(completion.choices[0].message.content ?? "{}");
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
