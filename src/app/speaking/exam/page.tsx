"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  Square,
  ChevronRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  RefreshCw,
  BookOpen,
  MessageSquare,
  Trophy,
  Lightbulb,
  Volume2,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { StepIndicator } from "@/components/shared/StepIndicator";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { QUOTA_EXCEEDED_CODE } from "@/lib/geminiErrors";
import { safeJson, fetchWithTimeout } from "@/lib/utils";
import { blobToWavChunks, getSupportedAudioMimeType } from "@/lib/audioUtils";
import { EXAM_META } from "@/data/exams";
import type {
  ExamType,
  ExamLevel,
  ExamInstruction,
  ExamFeedback,
  ExamStep,
} from "@/types";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const STEPS = ["Exam", "Instructions", "Recording", "Results"];
const STEP_MAP: Record<ExamStep, number> = {
  select: 0,
  loading: 0,
  instruction: 1,
  recording: 2,
  processing: 2,
  feedback: 3,
  results: 3,
};

const SCORE_LABELS: Record<number, string> = {
  1: "Needs work",
  2: "Basic",
  3: "Satisfactory",
  4: "Good",
  5: "Excellent",
};

const SCORE_COLORS: Record<number, string> = {
  1: "bg-red-100 text-red-700 border-red-200",
  2: "bg-orange-100 text-orange-700 border-orange-200",
  3: "bg-yellow-100 text-yellow-700 border-yellow-200",
  4: "bg-blue-100 text-blue-700 border-blue-200",
  5: "bg-green-100 text-green-700 border-green-200",
};

const TASK_TYPE_LABELS: Record<string, string> = {
  monologue: "Monologue",
  interaction: "Interaction",
  debate: "Debate",
};

export default function ExamSpeakingPage() {
  const router = useRouter();
  const [step, setStep] = useState<ExamStep>("select");
  const [exam, setExam] = useState<ExamType | null>(null);
  const [level, setLevel] = useState<ExamLevel | null>(null);
  const [instruction, setInstruction] = useState<ExamInstruction | null>(null);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [userTranscripts, setUserTranscripts] = useState<string[]>([]);
  const [recordedBlobs, setRecordedBlobs] = useState<Blob[]>([]);
  const [processingMsg, setProcessingMsg] = useState("");
  const [feedback, setFeedback] = useState<ExamFeedback | null>(null);
  const [showSuggestedResponse, setShowSuggestedResponse] = useState(false);
  const [quotaError, setQuotaError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const durationPerTurn = instruction?.durationPerTurnSeconds ?? 90;
  const totalTurns = instruction?.examinerTurns.length ?? 1;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    setIsRecording(false);
  }, []);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setElapsed((prev) => {
          if (prev + 1 >= durationPerTurn) {
            stopRecording();
            return durationPerTurn;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRecording, durationPerTurn, stopRecording]);

  // ── Step 1: Load scenario ──────────────────────────────────────────────────
  async function handleStartExam() {
    if (!exam || !level) return;
    setStep("loading");
    setQuotaError(null);

    try {
      const res = await fetchWithTimeout(
        "/api/speaking/exam/scenario",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ exam, level }),
        },
        65_000
      );
      const data = await safeJson(res);
      if (!res.ok || !data) {
        const err = data as unknown as { code?: string; error?: string } | null;
        if (err?.code === QUOTA_EXCEEDED_CODE) { setQuotaError(err.error!); setStep("select"); return; }
        throw new Error(err?.error ?? `Server error (${res.status}) — please try again`);
      }
      setInstruction(data as unknown as ExamInstruction);
      setCurrentTurn(0);
      setUserTranscripts([]);
      setRecordedBlobs([]);
      setStep("instruction");
    } catch (err) {
      console.error(err);
      setStep("select");
      alert(`Failed to load scenario: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // ── Step 3: Recording ──────────────────────────────────────────────────────
  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = getSupportedAudioMimeType();
      const mr = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        const mtype = mr.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mtype });
        setRecordedBlobs((prev) => [...prev, blob]);
        await transcribeTurn(blob, currentTurn);
      };

      mr.start(1000);
      setElapsed(0);
      setIsRecording(true);
    } catch {
      alert("Please allow microphone access to record your response.");
    }
  }

  async function transcribeTurn(blob: Blob, turnIndex: number) {
    if (IS_DEMO) {
      await new Promise((r) => setTimeout(r, 1000));
      const demoText = DEMO_TRANSCRIPTS[turnIndex] ?? "Réponse de démonstration.";
      const updated = [...userTranscripts];
      updated[turnIndex] = demoText;
      setUserTranscripts(updated);
      advanceTurnOrFinish(updated, turnIndex);
      return;
    }

    setProcessingMsg("Converting audio...");
    setStep("processing");

    try {
      // Decode the browser blob (webm/mp4/etc.) and re-encode as 28-second
      // WAV chunks that Z.ai's GLM-ASR-2512 endpoint accepts.
      const chunks = await blobToWavChunks(blob);
      if (chunks.length === 0) {
        throw new Error("No audio data recorded — please try again.");
      }

      setProcessingMsg("Transcribing your response...");
      const parts: string[] = [];

      for (const chunk of chunks) {
        const formData = new FormData();
        formData.append("audio", chunk, "recording.wav");
        const res = await fetch("/api/speaking/transcribe", { method: "POST", body: formData });
        const tData = await safeJson(res);
        if (!res.ok || !tData) {
          const err = tData as unknown as { code?: string; error?: string } | null;
          if (err?.code === QUOTA_EXCEEDED_CODE) { setQuotaError(err.error!); setStep("recording"); return; }
          throw new Error(err?.error ?? `Server error (${res.status}) — please try again`);
        }
        const { transcript } = tData as { transcript: string; detectedLanguage: string };
        if (transcript) parts.push(transcript);
      }

      const fullTranscript = parts.join(" ");
      const updated = [...userTranscripts];
      updated[turnIndex] = fullTranscript;
      setUserTranscripts(updated);
      advanceTurnOrFinish(updated, turnIndex);
    } catch (err) {
      console.error(err);
      setStep("recording");
      alert(`Transcription failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function advanceTurnOrFinish(transcripts: string[], finishedTurn: number) {
    const nextTurn = finishedTurn + 1;
    if (nextTurn < totalTurns) {
      setCurrentTurn(nextTurn);
      setElapsed(0);
      setStep("recording");
    } else {
      setStep("recording"); // show submit button
    }
  }

  async function submitForFeedback() {
    if (!instruction) return;
    setStep("processing");
    setProcessingMsg("Analyzing your performance...");

    try {
      const res = await fetchWithTimeout(
        "/api/speaking/exam/feedback",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            exam: instruction.exam,
            level: instruction.level,
            taskType: instruction.taskType,
            title: instruction.title,
            examinerTurns: instruction.examinerTurns,
            userTranscripts,
          }),
        },
        65_000
      );
      const data = await safeJson(res);
      if (!res.ok || !data) {
        const err = data as unknown as { code?: string; error?: string } | null;
        if (err?.code === QUOTA_EXCEEDED_CODE) { setQuotaError(err.error!); setStep("recording"); return; }
        throw new Error(err?.error ?? `Server error (${res.status}) — please try again`);
      }
      setFeedback(data as unknown as ExamFeedback);
      setShowSuggestedResponse(false);
      setStep("feedback");
    } catch (err) {
      console.error(err);
      setStep("recording");
      alert(`Feedback failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async function handleDemoRecord() {
    setIsRecording(true);
    setElapsed(0);
    await new Promise((r) => setTimeout(r, 2500));
    setIsRecording(false);
    const dummy = new Blob([], { type: "audio/webm" });
    setRecordedBlobs((prev) => [...prev, dummy]);
    await transcribeTurn(dummy, currentTurn);
  }

  function handleRetry() {
    setStep("select");
    setInstruction(null);
    setFeedback(null);
    setUserTranscripts([]);
    setRecordedBlobs([]);
    setCurrentTurn(0);
  }

  function handleNewScenario() {
    if (!exam || !level) { handleRetry(); return; }
    setInstruction(null);
    setFeedback(null);
    setUserTranscripts([]);
    setRecordedBlobs([]);
    setCurrentTurn(0);
    handleStartExam();
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  const allTurnsRecorded = userTranscripts.length >= totalTurns;
  const timeLeft = durationPerTurn - elapsed;
  const progressPct = Math.min((elapsed / durationPerTurn) * 100, 100);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 pb-20">
      <ModuleHeader
        title="Oral Exam Practice"
        icon={<GraduationCap className="w-4 h-4 text-indigo-600" />}
        accentColor="bg-indigo-100"
      />

      <div className="max-w-2xl mx-auto px-4 pt-6 space-y-6">
        {/* Mode switcher */}
        {step === "select" && (
          <div className="p-1 bg-slate-100 rounded-xl flex gap-1">
            <div className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white shadow-sm text-sm font-semibold text-indigo-700">
              <GraduationCap className="w-4 h-4" />
              Exam Practice
            </div>
            <button
              onClick={() => router.push("/speaking")}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-slate-500 hover:bg-white hover:text-blue-600 transition-all"
            >
              <Mic className="w-4 h-4" />
              Free Speaking
            </button>
          </div>
        )}
        {/* Back link when mid-session */}
        {step !== "select" && (
          <button
            onClick={() => router.push("/speaking")}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Free Speaking
          </button>
        )}

        {quotaError && (
          <QuotaBanner message={quotaError} onDismiss={() => setQuotaError(null)} />
        )}

        <StepIndicator steps={STEPS} currentStep={STEP_MAP[step]} />

        {/* ── STEP 1: Exam + Level Selection ─────────────────────────────── */}
        {(step === "select") && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">Choose your exam</h2>
              <div className="space-y-3">
                {(Object.keys(EXAM_META) as ExamType[]).map((e) => (
                  <div
                    key={e}
                    role="button"
                    onClick={() => { setExam(e); setLevel(null); }}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      exam === e
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-slate-200 bg-white hover:border-indigo-300"
                    }`}
                  >
                    <p className="font-medium text-slate-800">{EXAM_META[e].label}</p>
                    <p className="text-sm text-slate-500 mt-0.5">{EXAM_META[e].description}</p>
                  </div>
                ))}
              </div>
            </div>

            {exam && (
              <div>
                <h2 className="text-lg font-semibold text-slate-800 mb-3">Choose your level</h2>
                <div className="flex flex-wrap gap-3">
                  {EXAM_META[exam].levels.map((l) => (
                    <button
                      key={l.value}
                      onClick={() => setLevel(l.value)}
                      className={`px-4 py-2.5 rounded-xl border-2 font-medium text-sm transition-all ${
                        level === l.value
                          ? "border-indigo-500 bg-indigo-500 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Button
              onClick={handleStartExam}
              disabled={!exam || !level}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl text-base font-semibold"
            >
              Start Practice
              <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          </div>
        )}

        {/* ── Loading ─────────────────────────────────────────────────────── */}
        {step === "loading" && (
          <Card className="rounded-2xl border-0 shadow-md">
            <CardContent className="pt-8 pb-8 flex flex-col items-center gap-4 text-center">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
              <p className="text-slate-600 font-medium">Generating your scenario…</p>
              <p className="text-sm text-slate-400">AI is preparing your personalised exercise</p>
            </CardContent>
          </Card>
        )}

        {/* ── STEP 2: Instruction ─────────────────────────────────────────── */}
        {step === "instruction" && instruction && (
          <div className="space-y-4">
            <Card className="rounded-2xl border-0 shadow-md bg-white">
              <CardContent className="pt-6 pb-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">{instruction.title}</h2>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      <Badge variant="secondary" className="text-xs">
                        {instruction.exam === "tcf" ? "TCF" : "Francisation QC"}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Niveau {instruction.level}
                      </Badge>
                      <Badge variant="outline" className="text-xs text-indigo-600 border-indigo-200">
                        {TASK_TYPE_LABELS[instruction.taskType]}
                      </Badge>
                    </div>
                  </div>
                  <BookOpen className="w-6 h-6 text-indigo-400 flex-shrink-0 mt-1" />
                </div>

                <div className="bg-indigo-50 rounded-xl p-4">
                  <p className="text-sm font-semibold text-indigo-700 mb-1.5">Instructions</p>
                  <p className="text-slate-700 leading-relaxed">{instruction.instruction}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-600 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    Examiner role: <span className="font-normal text-slate-500">{instruction.examinerRole}</span>
                  </p>
                  <p className="text-sm text-slate-500">
                    {totalTurns === 1
                      ? `1 turn · ${formatTime(durationPerTurn)} max`
                      : `${totalTurns} turns · ${formatTime(durationPerTurn)} per turn`}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={() => setStep("recording")}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl text-base font-semibold"
            >
              <Mic className="w-5 h-5 mr-2" />
              Start Recording
            </Button>
          </div>
        )}

        {/* ── STEP 3: Recording / Multi-turn conversation ──────────────────── */}
        {(step === "recording" || step === "processing") && instruction && (
          <div className="space-y-4">
            {/* Progress through turns */}
            {totalTurns > 1 && (
              <div className="flex items-center gap-2">
                {instruction.examinerTurns.map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 h-1.5 rounded-full transition-all ${
                      i < userTranscripts.length
                        ? "bg-green-400"
                        : i === currentTurn
                        ? "bg-indigo-400"
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Completed turns */}
            {userTranscripts.map((transcript, i) => (
              <Card key={i} className="rounded-2xl border-0 shadow-sm bg-green-50">
                <CardContent className="pt-4 pb-4 space-y-2">
                  <p className="text-xs font-semibold text-green-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Turn {i + 1} recorded
                  </p>
                  <div className="bg-white rounded-lg p-3 text-xs text-slate-500 italic">
                    &ldquo;{instruction.examinerTurns[i]}&rdquo;
                  </div>
                  <p className="text-sm text-slate-700 leading-snug">{transcript}</p>
                </CardContent>
              </Card>
            ))}

            {/* Current or pending turn */}
            {!allTurnsRecorded && (
              <Card className="rounded-2xl border-0 shadow-md bg-white">
                <CardContent className="pt-6 pb-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Volume2 className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-indigo-600 mb-1">
                        {instruction.examinerRole} — Turn {currentTurn + 1} / {totalTurns}
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        {instruction.examinerTurns[currentTurn]}
                      </p>
                    </div>
                  </div>

                  {/* Timer */}
                  {isRecording && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span className="text-red-500 font-medium flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />
                          Recording
                        </span>
                        <span>{formatTime(timeLeft)} restant</span>
                      </div>
                      <Progress value={progressPct} className="h-1.5" />
                    </div>
                  )}

                  {/* Recording buttons */}
                  {step !== "processing" && (
                    <div className="flex gap-3">
                      {!isRecording ? (
                        IS_DEMO ? (
                          <Button
                            onClick={handleDemoRecord}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                          >
                            <Mic className="w-4 h-4 mr-2" />
                            Simulate recording (demo)
                          </Button>
                        ) : (
                          <Button
                            onClick={startRecording}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                          >
                            <Mic className="w-4 h-4 mr-2" />
                            Respond
                          </Button>
                        )
                      ) : (
                        <Button
                          onClick={stopRecording}
                          variant="outline"
                          className="flex-1 border-red-300 text-red-600 hover:bg-red-50 rounded-xl"
                        >
                          <Square className="w-4 h-4 mr-2" />
                          Stop Recording
                        </Button>
                      )}
                    </div>
                  )}

                  {step === "processing" && (
                    <div className="flex items-center gap-2 text-sm text-indigo-600">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {processingMsg}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Submit button when all turns done */}
            {allTurnsRecorded && step !== "processing" && (
              <Button
                onClick={submitForFeedback}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl text-base font-semibold"
              >
              <ChevronRight className="w-5 h-5 mr-2" />
              Get My Feedback
              </Button>
            )}

            {step === "processing" && allTurnsRecorded && (
              <Card className="rounded-2xl border-0 shadow-sm">
                <CardContent className="pt-5 pb-5 flex items-center gap-3 text-indigo-600">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="font-medium">{processingMsg}</span>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* ── STEP 4: Feedback ─────────────────────────────────────────────── */}
        {step === "feedback" && feedback && instruction && (
          <div className="space-y-4">
            {/* Band / overall */}
            <Card className="rounded-2xl border-0 shadow-md bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
              <CardContent className="pt-6 pb-6 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-indigo-200 text-sm">Estimated level</p>
                    <p className="text-4xl font-bold">{feedback.bandEquivalent}</p>
                  </div>
                  <Trophy className="w-10 h-10 text-indigo-200" />
                </div>
                <p className="text-sm text-indigo-100 leading-relaxed">{feedback.overallComment}</p>
              </CardContent>
            </Card>

            {/* Three scoring dimensions */}
            {[
              { key: "fluency" as const, label: "Fluency and Coherence", emoji: "🌊" },
              { key: "lexical" as const, label: "Lexical Resource (Vocabulary)", emoji: "📚" },
              { key: "grammar" as const, label: "Grammatical Range and Accuracy", emoji: "📝" },
            ].map(({ key, label, emoji }) => {
              const score = feedback.scores[key];
              return (
                <Card key={key} className="rounded-2xl border-0 shadow-sm bg-white">
                  <CardContent className="pt-5 pb-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">
                        {emoji} {label}
                      </span>
                      <span className={`px-2.5 py-1 rounded-lg text-sm font-bold border ${SCORE_COLORS[score]}`}>
                        {score}/5 — {SCORE_LABELS[score]}
                      </span>
                    </div>
                    <Progress value={(score / 5) * 100} className="h-2" />
                    <p className="text-sm text-slate-600 leading-relaxed">{feedback.feedback[key]}</p>
                  </CardContent>
                </Card>
              );
            })}

            {/* Suggested response */}
            <Card className="rounded-2xl border-0 shadow-sm bg-amber-50 border border-amber-100">
              <CardContent className="pt-5 pb-5 space-y-3">
                <button
                  onClick={() => setShowSuggestedResponse((v) => !v)}
                  className="w-full flex items-center justify-between"
                >
                  <span className="font-semibold text-amber-800 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    Suggested Response
                  </span>
                  <span className="text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                    {showSuggestedResponse ? "Hide" : "Show"}
                  </span>
                </button>
                {showSuggestedResponse && (
                  <p className="text-sm text-amber-900 leading-relaxed whitespace-pre-wrap">
                    {feedback.suggestedResponse}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleNewScenario}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
              >
              <RefreshCw className="w-4 h-4 mr-2" />
              New Scenario
              </Button>
              <Button
                onClick={handleRetry}
                variant="outline"
                className="flex-1 rounded-xl"
              >
                Change Exam
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const DEMO_TRANSCRIPTS = [
  "Bonjour, je suis très heureux de participer à cet entretien. J'ai travaillé pendant cinq ans dans la communication digitale. J'ai géré des campagnes sur les réseaux sociaux et coordonné des équipes créatives. Ce qui m'intéresse dans ce poste, c'est l'opportunité de travailler pour une entreprise innovante.",
  "Oui, bien sûr. L'année dernière, j'ai dirigé le lancement d'une campagne pour un nouveau produit. J'ai coordonné les graphistes, les rédacteurs et l'équipe marketing. Nous avons respecté le délai et dépassé nos objectifs de portée de vingt pour cent.",
  "Avec un budget limité, je commencerais par bien définir les personas de nos clients internationaux. Ensuite, j'utiliserais principalement les réseaux sociaux et le contenu vidéo, qui ont le meilleur retour sur investissement. Je créerais des versions adaptées culturellement pour chaque marché prioritaire.",
];
