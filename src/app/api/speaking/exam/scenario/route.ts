import { NextRequest, NextResponse } from "next/server";
import { requireIdentity } from "../../../../../../cursor/identity";
import { pickBankedScenario } from "@/data/exams-bank";
import type { ExamType, ExamLevel } from "@/types";

// No AI call — scenarios are fully pre-written in the Option-B bank.
export const maxDuration = 30;

const ALLOWED_EXAMS: ExamType[] = ["tcf", "francisation-qc"];
const ALLOWED_LEVELS: ExamLevel[] = ["B2", "4", "5"];

export async function POST(req: NextRequest) {
  const identity = await requireIdentity(req);
  if (identity instanceof Response) return identity;

  try {
    const body = await req.json();
    const { exam, level } = body as { exam: ExamType; level: ExamLevel };

    if (!ALLOWED_EXAMS.includes(exam)) {
      return NextResponse.json({ error: "Invalid exam" }, { status: 400 });
    }
    if (!ALLOWED_LEVELS.includes(level)) {
      return NextResponse.json({ error: "Invalid level" }, { status: 400 });
    }

    const scenario = pickBankedScenario(exam, level);
    if (!scenario) {
      return NextResponse.json({ error: "No scenarios available for this exam/level" }, { status: 404 });
    }

    return NextResponse.json({
      scenarioId: scenario.id,
      exam,
      level,
      taskType: scenario.taskType,
      title: scenario.title,
      instruction: scenario.instruction,
      examinerRole: scenario.examinerRole,
      examinerTurns: scenario.examinerTurns,
      durationPerTurnSeconds: scenario.durationPerTurnSeconds,
    });
  } catch (err: unknown) {
    console.error("Exam scenario error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
