import { NextRequest, NextResponse } from "next/server";
import { requireIdentity } from "../../../../../cursor/identity";
import { DEMO_LISTENING } from "@/lib/mockData";
import { isQuotaError, QUOTA_EXCEEDED_BODY } from "@/lib/geminiErrors";
import { createZaiClient, isZaiDemo, ZAI_TEXT_MODEL } from "@/lib/zai";

export const maxDuration = 60;

const ALLOWED_LANGUAGES = ["English", "French", "Spanish", "Japanese", "Mandarin", "Vietnamese"];
const ALLOWED_LEVELS = ["A1", "A2", "B1", "B2"];
const ALLOWED_CONTENT_TYPES = ["dialogue", "news", "story", "announce"];
const MAX_TOPIC_LENGTH = 100;

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  if (isZaiDemo()) {
    await new Promise((r) => setTimeout(r, 1200));
    return NextResponse.json(DEMO_LISTENING);
  }

  try {
    const zai = createZaiClient();
    const body = await req.json();
    const { language, level, topic, contentType } = body;

    if (!ALLOWED_LANGUAGES.includes(language)) {
      return NextResponse.json({ error: "Invalid language" }, { status: 400 });
    }
    if (!ALLOWED_LEVELS.includes(level)) {
      return NextResponse.json({ error: "Invalid level" }, { status: 400 });
    }
    if (!ALLOWED_CONTENT_TYPES.includes(contentType)) {
      return NextResponse.json({ error: "Invalid content type" }, { status: 400 });
    }
    if (!topic || typeof topic !== "string") {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }
    const safeTopic = String(topic).slice(0, MAX_TOPIC_LENGTH);

    const wordCounts: Record<string, number> = {
      A1: 80, A2: 120, B1: 180, B2: 250,
    };
    const wordCount = wordCounts[level] ?? 150;

    const completion = await zai.chat.completions.create({
      model: ZAI_TEXT_MODEL,
      messages: [
        {
          role: "system",
          content: `You are a language learning content creator. Generate natural, engaging ${contentType} transcripts in ${language} for ${level} learners.`,
        },
        {
          role: "user",
          content: `Create a ${contentType} in ${language} at ${level} level about "${safeTopic}". Approximately ${wordCount} words.\nReturn JSON: { "title": "...", "transcript": "..." }`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const data = JSON.parse(completion.choices[0].message.content ?? "{}");
    const duration = Math.ceil((data.transcript.split(/\s+/).length / 130) * 60);

    return NextResponse.json(
      { title: data.title, transcript: data.transcript, duration },
      { headers: { "cache-control": "private, no-store" } }
    );
  } catch (err: unknown) {
    console.error("Listening generate error:", err);
    if (isQuotaError(err)) return NextResponse.json(QUOTA_EXCEEDED_BODY, { status: 429 });
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
