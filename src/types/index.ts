export type Language = "English" | "Spanish" | "French" | "Japanese" | "Mandarin" | "Vietnamese";
export type Level = "A1" | "A2" | "B1" | "B2";
export type ContentType = "dialogue" | "news" | "story" | "announce";
export type TimeLimit = 1 | 3;

// Listening module types
export interface ListeningSettings {
  language: Language;
  level: Level;
  topic: string;
  contentType: ContentType;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface ListeningContent {
  transcript: string;
  title: string;
  duration: number;
}

export type ListeningStep =
  | "settings"
  | "loading"
  | "listening"
  | "quiz"
  | "results";

// Speaking module types
export interface SpeakingSettings {
  timeLimit: TimeLimit;
}

export interface SpeakingFeedback {
  overallScore: number;
  points: FeedbackPoint[];
  summary: string;
  detectedLanguage?: string;
}

export interface FeedbackPoint {
  category: "grammar" | "vocabulary" | "fluency" | "pronunciation";
  title: string;
  detail: string;
  positive: boolean;
}

export type SpeakingStep =
  | "settings"
  | "recording"
  | "processing"
  | "feedback"
  | "quiz"
  | "results";

// ── Exam Speaking module types ──────────────────────────────────────────────

export type ExamType = "tcf" | "francisation-qc";
export type TCFLevel = "B2";
export type FrancisationLevel = "4" | "5";
export type ExamLevel = TCFLevel | FrancisationLevel;
export type ExamTaskType = "monologue" | "interaction" | "debate";

/** A scenario seed stored in the Option-C bank. The AI expands this into a full instruction. */
export interface ExamScenario {
  id: string;
  taskType: ExamTaskType;
  topic: string;
  title: string;
  examinerRole: string;
  situationSeed: string;
  keyFunctions: string[];
  numTurns: 1 | 2 | 3;
  durationPerTurnSeconds: number;
}

/**
 * A fully pre-written scenario (Option-B bank).
 * No AI call is required — `instruction` and `examinerTurns` are ready to use directly.
 */
export interface ExamScenarioBanked {
  id: string;
  taskType: ExamTaskType;
  topic: string;
  title: string;
  examinerRole: string;
  /** Student-facing task description shown on the instruction screen. */
  instruction: string;
  /** One pre-written opening/follow-up line per candidate turn. */
  examinerTurns: string[];
  numTurns: 1 | 2 | 3;
  durationPerTurnSeconds: number;
  keyFunctions: string[];
}

/** The expanded instruction returned by /api/speaking/exam/scenario. */
export interface ExamInstruction {
  scenarioId: string;
  exam: ExamType;
  level: ExamLevel;
  taskType: ExamTaskType;
  title: string;
  instruction: string;
  examinerRole: string;
  examinerTurns: string[];
  durationPerTurnSeconds: number;
}

export interface ExamFeedbackScores {
  fluency: number;   // 1–5
  lexical: number;   // 1–5
  grammar: number;   // 1–5
}

export interface ExamFeedback {
  scores: ExamFeedbackScores;
  bandEquivalent: string;
  feedback: {
    fluency: string;
    lexical: string;
    grammar: string;
  };
  suggestedResponse: string;
  overallComment: string;
}

export type ExamStep =
  | "select"
  | "loading"
  | "instruction"
  | "recording"
  | "processing"
  | "feedback"
  | "results";
