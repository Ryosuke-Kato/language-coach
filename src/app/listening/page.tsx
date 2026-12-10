"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Headphones,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  CheckCircle2,
  XCircle,
  FlaskConical,
  ImageIcon,
  Tag,
  Upload,
  Loader2,
  Volume2,
} from "lucide-react";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { StepIndicator } from "@/components/shared/StepIndicator";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { QUOTA_EXCEEDED_CODE } from "@/lib/geminiErrors";
import { safeJson, fetchWithTimeout } from "@/lib/utils";
import type {
  Language,
  Level,
  ContentType,
  ListeningSettings,
  ListeningContent,
  QuizQuestion,
  ListeningStep,
} from "@/types";

const LANGUAGES: Language[] = ["English", "French", "Spanish", "Japanese", "Mandarin", "Vietnamese"];
const LEVELS: Level[] = ["A1", "A2", "B1", "B2"];
const CONTENT_TYPES: ContentType[] = ["dialogue", "news", "story", "announce"];
const PRESET_TOPICS = [
  "Travel",
  "Food & Cooking",
  "Technology",
  "Sports",
  "Environment",
  "Health",
  "Music",
  "Daily Life",
  "History",
  "Science",
];

const LANG_BCP47: Record<Language, string> = {
  English: "en-US",
  French: "fr-FR",
  Spanish: "es-ES",
  Japanese: "ja-JP",
  Mandarin: "zh-CN",
  Vietnamese: "vi-VN",
};

const STEPS = ["Settings", "Listen", "Quiz", "Results"];
const STEP_MAP: Record<ListeningStep, number> = {
  settings: 0,
  loading: 1,
  listening: 1,
  quiz: 2,
  results: 3,
};

type TopicMode = "keyword" | "image";

export default function ListeningPage() {
  const [step, setStep] = useState<ListeningStep>("settings");
  const [settings, setSettings] = useState<ListeningSettings>({
    language: "French",
    level: "B1",
    topic: "Travel",
    contentType: "dialogue",
  });
  const [content, setContent] = useState<ListeningContent | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [showTranscript, setShowTranscript] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [charIndex, setCharIndex] = useState(0);
  const [loadingMsg, setLoadingMsg] = useState("Generating content...");

  // Audio state
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Topic mode
  const [topicMode, setTopicMode] = useState<TopicMode>("keyword");
  const [useOtherKeyword, setUseOtherKeyword] = useState(false);
  const [otherKeywordValue, setOtherKeywordValue] = useState("");
  const [detectedTopics, setDetectedTopics] = useState<string[]>([]);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [imageAnalysisError, setImageAnalysisError] = useState<string | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const keepaliveRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [ttsSupported, setTtsSupported] = useState(true);
  const [quotaError, setQuotaError] = useState<string | null>(null);

  // Whether to use the Gemini-generated audio (vs browser Web Speech API fallback)
  const useHtmlAudio = audioUrl !== null;

  useEffect(() => {
    if (typeof window !== "undefined" && !window.speechSynthesis) {
      setTtsSupported(false);
    }
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
      if (keepaliveRef.current) clearInterval(keepaliveRef.current);
    };
  }, []);

  // Stop speech when leaving listen step
  useEffect(() => {
    if (step !== "listening") {
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      if (keepaliveRef.current) clearInterval(keepaliveRef.current);
    }
  }, [step]);

  // Wire up HTML audio element events
  const handleAudioTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      setAudioCurrentTime(audioRef.current.currentTime);
    }
  }, []);

  const handleAudioEnded = useCallback(() => {
    setIsPlaying(false);
    if (content && audioRef.current) {
      setAudioCurrentTime(audioRef.current.duration);
    }
  }, [content]);

  const handleAudioLoadedMetadata = useCallback(() => {
    if (audioRef.current) {
      setAudioDuration(audioRef.current.duration);
    }
  }, []);

  function startKeepalive() {
    if (keepaliveRef.current) clearInterval(keepaliveRef.current);
    keepaliveRef.current = setInterval(() => {
      const synth = window.speechSynthesis;
      if (synth.speaking && !synth.paused) {
        synth.pause();
        synth.resume();
      }
    }, 10000);
  }

  function stopKeepalive() {
    if (keepaliveRef.current) {
      clearInterval(keepaliveRef.current);
      keepaliveRef.current = null;
    }
  }

  function createUtterance(text: string): SpeechSynthesisUtterance {
    const lang = LANG_BCP47[settings.language] ?? "en-US";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = ["A1", "A2"].includes(settings.level) ? 0.85 : 1.0;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang.startsWith(lang.split("-")[0]));
    if (match) utterance.voice = match;
    utterance.onboundary = (e) => setCharIndex(e.charIndex);
    utterance.onend = () => {
      setIsPlaying(false);
      stopKeepalive();
      if (content) setCharIndex(content.transcript.length);
    };
    utterance.onerror = (e) => {
      if (e.error === "interrupted" || e.error === "canceled") return;
      console.error("SpeechSynthesis error:", e.error);
      setIsPlaying(false);
      stopKeepalive();
      setTtsError(
        `Audio playback failed (${e.error}). Your browser may not support ${settings.language} text-to-speech. Use the transcript below instead.`
      );
    };
    return utterance;
  }

  function speakWithVoiceReady(text: string) {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices();
    if (voices.length > 0) {
      const utterance = createUtterance(text);
      utteranceRef.current = utterance;
      synth.speak(utterance);
      setIsPlaying(true);
      startKeepalive();
    } else {
      synth.onvoiceschanged = () => {
        synth.onvoiceschanged = null;
        const utterance = createUtterance(text);
        utteranceRef.current = utterance;
        synth.speak(utterance);
        setIsPlaying(true);
        startKeepalive();
      };
      setTimeout(() => {
        if (!synth.speaking) {
          const utterance = createUtterance(text);
          utteranceRef.current = utterance;
          synth.speak(utterance);
          setIsPlaying(true);
          startKeepalive();
        }
      }, 300);
    }
  }

  function togglePlay() {
    if (typeof window === "undefined" || !content) return;
    setTtsError(null);

    if (useHtmlAudio && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => setIsPlaying(true)).catch((e) => {
          console.error("Audio play error:", e);
          setTtsError("Audio playback failed. Try reloading the page.");
        });
      }
      return;
    }

    // Web Speech API fallback
    if (!ttsSupported) {
      setTtsError("Text-to-speech is not supported in this browser. Use the transcript below.");
      return;
    }
    const synth = window.speechSynthesis;
    if (isPlaying) {
      synth.pause();
      stopKeepalive();
      setIsPlaying(false);
    } else {
      if (synth.paused && utteranceRef.current) {
        synth.resume();
        setIsPlaying(true);
        startKeepalive();
      } else {
        speakWithVoiceReady(content.transcript);
      }
    }
  }

  function handleRestart() {
    if (typeof window === "undefined" || !content) return;
    setTtsError(null);

    if (useHtmlAudio && audioRef.current) {
      audioRef.current.currentTime = 0;
      setAudioCurrentTime(0);
      audioRef.current.play().then(() => setIsPlaying(true)).catch(console.error);
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();
    stopKeepalive();
    setCharIndex(0);
    setIsPlaying(false);
    setTimeout(() => speakWithVoiceReady(content.transcript), 100);
  }

  async function handleGenerate() {
    setStep("loading");
    setLoadingMsg("Generating transcript...");
    setAudioUrl(null);
    setAudioCurrentTime(0);
    setAudioDuration(0);

    try {
      const res = await fetchWithTimeout(
        "/api/listening/generate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(settings),
        },
        65_000  // slightly above server maxDuration so server error reaches client
      );
      const data = (await safeJson(res)) as ListeningContent | null;
      if (!res.ok || !data) {
        const err = data as unknown as { code?: string; error?: string } | null;
        if (err?.code === QUOTA_EXCEEDED_CODE) { setQuotaError(err.error!); setStep("settings"); return; }
        throw new Error(err?.error ?? `Server error (${res.status}) — please try again`);
      }
      setContent(data);
      setCharIndex(0);

      setLoadingMsg("Generating quiz & audio...");

      // Quiz and TTS run in parallel; TTS has a 30 s timeout (non-fatal if it misses)
      const [qRes, ttsRes] = await Promise.all([
        fetch("/api/listening/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transcript: data.transcript,
            language: settings.language,
            level: settings.level,
          }),
        }),
        fetchWithTimeout(
          "/api/listening/tts",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              transcript: data.transcript,
              language: settings.language,
            }),
          },
          30_000
        ).catch(() => null),  // TTS timeout / network error is non-fatal
      ]);

      const qData = await safeJson(qRes);
      if (!qRes.ok || !qData) {
        const qErr = qData as unknown as { code?: string; error?: string } | null;
        if (qErr?.code === QUOTA_EXCEEDED_CODE) { setQuotaError(qErr.error!); setStep("settings"); return; }
        throw new Error(qErr?.error ?? `Server error (${qRes.status}) — please try again`);
      }
      setQuestions(((qData as Record<string, unknown>).questions as QuizQuestion[]) ?? []);

      // TTS audio (non-fatal if it fails — falls back to Web Speech API)
      if (ttsRes?.ok) {
        const ttsData = await safeJson(ttsRes);
        if (ttsData && (ttsData as Record<string, unknown>).audio) {
          const { audio, mimeType } = ttsData as { audio: string; mimeType?: string };
          const bytes = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0));
          const blob = new Blob([bytes], { type: mimeType ?? "audio/wav" });
          setAudioUrl(URL.createObjectURL(blob));
        }
      }

      setStep("listening");
    } catch (err) {
      console.error(err);
      setStep("settings");
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes(QUOTA_EXCEEDED_CODE) || msg.toLowerCase().includes("quota")) {
        setQuotaError(msg);
      } else {
        alert(`Generation failed: ${msg}`);
      }
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => setImagePreviewUrl(ev.target?.result as string);
    reader.readAsDataURL(file);

    setIsAnalyzingImage(true);
    setDetectedTopics([]);
    setImageAnalysisError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetchWithTimeout(
        "/api/listening/analyze-image",
        { method: "POST", body: formData },
        65_000
      );
      const data = await safeJson<{ topics?: string[]; code?: string; error?: string }>(res);
      if (!res.ok || !data) {
        if (data?.code === QUOTA_EXCEEDED_CODE) {
          setQuotaError(data.error!);
          return;
        }
        throw new Error(data?.error ?? `Server error (${res.status}) — please try again`);
      }
      const topics: string[] = data.topics ?? [];
      if (topics.length === 0) throw new Error("No topics detected — try a different image");
      setDetectedTopics(topics);
      setSettings((s) => ({ ...s, topic: topics[0] }));
    } catch (err) {
      console.error("Image analysis error:", err);
      setImageAnalysisError(err instanceof Error ? err.message : "Analysis failed — please try again");
    } finally {
      setIsAnalyzingImage(false);
    }
  }

  function handleSelectPresetTopic(topic: string) {
    setSettings((s) => ({ ...s, topic }));
    setUseOtherKeyword(false);
    setOtherKeywordValue("");
  }

  function handleSelectOther() {
    setUseOtherKeyword(true);
    setSettings((s) => ({ ...s, topic: otherKeywordValue }));
  }

  function handleOtherKeywordChange(value: string) {
    setOtherKeywordValue(value);
    setSettings((s) => ({ ...s, topic: value }));
  }

  function handleTopicModeChange(mode: TopicMode) {
    setTopicMode(mode);
    setImageAnalysisError(null);
    if (mode === "keyword") {
      setSettings((s) => ({ ...s, topic: "Travel" }));
      setUseOtherKeyword(false);
      setOtherKeywordValue("");
    } else {
      if (detectedTopics.length === 0) setSettings((s) => ({ ...s, topic: "" }));
    }
  }

  function formatTime(s: number) {
    if (!isFinite(s) || isNaN(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  function handleAnswer(questionId: number, optionIndex: number) {
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function calculateScore() {
    return questions.filter((q) => userAnswers[q.id] === q.correctIndex).length;
  }

  function handleRetry() {
    if (typeof window !== "undefined") window.speechSynthesis.cancel();
    if (audioRef.current) audioRef.current.pause();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setStep("settings");
    setContent(null);
    setQuestions([]);
    setUserAnswers({});
    setCharIndex(0);
    setIsPlaying(false);
    setShowTranscript(false);
  }

  // Progress values
  const displayDuration = useHtmlAudio ? audioDuration : (content?.duration ?? 0);
  const displayCurrentTime = useHtmlAudio ? audioCurrentTime : Math.floor((charIndex / (content?.transcript.length ?? 1)) * (content?.duration ?? 0));
  const progress = displayDuration > 0 ? Math.min((displayCurrentTime / displayDuration) * 100, 100) : 0;
  const isPresetSelected = !useOtherKeyword && PRESET_TOPICS.includes(settings.topic);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hidden HTML audio element for Gemini TTS output */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleAudioTimeUpdate}
          onEnded={handleAudioEnded}
          onLoadedMetadata={handleAudioLoadedMetadata}
          preload="auto"
        />
      )}

      <ModuleHeader
        title="Listening"
        icon={<Headphones className="w-4 h-4 text-orange-500" />}
        accentColor="bg-orange-100"
      />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 sm:py-8">
        {quotaError && (
          <div className="mb-4">
            <QuotaBanner message={quotaError} onDismiss={() => setQuotaError(null)} />
          </div>
        )}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <StepIndicator steps={STEPS} currentStep={STEP_MAP[step]} color="bg-orange-400" />
          <span className="text-sm text-muted-foreground">{STEPS[STEP_MAP[step]]}</span>
        </div>

        {/* Settings */}
        {step === "settings" && (
          <div className="space-y-6">
            {IS_DEMO && (
              <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
                <FlaskConical className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  <span className="font-semibold">Demo mode</span> — pre-written English
                  content loads instantly. Add a{" "}
                  <code className="bg-amber-100 px-1 rounded">GEMINI_API_KEY</code> to
                  generate real content in your selected language.
                </span>
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold mb-1">Set up your session</h1>
              <p className="text-muted-foreground text-base">Choose what you want to practice today.</p>
            </div>

            <div className="grid gap-5">
              {/* Language */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Target Language</Label>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSettings((s) => ({ ...s, language: lang }))}
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] ${
                        settings.language === lang
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted hover:bg-accent active:bg-accent"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Level */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Level</Label>
                <div className="flex gap-3">
                  {LEVELS.map((level) => (
                    <button
                      key={level}
                      onClick={() => setSettings((s) => ({ ...s, level }))}
                      className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-colors min-h-[52px] ${
                        settings.level === level
                          ? "bg-orange-400 text-white"
                          : "bg-muted hover:bg-accent active:bg-accent"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Topic</Label>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleTopicModeChange("keyword")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] ${
                      topicMode === "keyword"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-accent active:bg-accent"
                    }`}
                  >
                    <Tag className="w-4 h-4" />
                    Keyword
                  </button>
                  <button
                    onClick={() => handleTopicModeChange("image")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] ${
                      topicMode === "image"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-accent active:bg-accent"
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    Image
                  </button>
                </div>

                {topicMode === "keyword" && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {PRESET_TOPICS.map((topic) => (
                        <button
                          key={topic}
                          onClick={() => handleSelectPresetTopic(topic)}
                          className={`px-4 py-2.5 rounded-xl text-sm transition-colors min-h-[44px] ${
                            isPresetSelected && settings.topic === topic
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted hover:bg-accent active:bg-accent"
                          }`}
                        >
                          {topic}
                        </button>
                      ))}
                      <button
                        onClick={handleSelectOther}
                        className={`px-4 py-2.5 rounded-xl text-sm transition-colors min-h-[44px] ${
                          useOtherKeyword
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted hover:bg-accent active:bg-accent"
                        }`}
                      >
                        Other
                      </button>
                    </div>
                    {useOtherKeyword && (
                      <input
                        autoFocus
                        type="text"
                        placeholder="Enter a topic or keyword…"
                        value={otherKeywordValue}
                        onChange={(e) => handleOtherKeywordChange(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-input bg-background text-base focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    )}
                  </div>
                )}

                {topicMode === "image" && (
                  <div className="space-y-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex flex-col items-center gap-3 py-8 rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/30 transition-colors"
                    >
                      {imagePreviewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={imagePreviewUrl} alt="Uploaded" className="max-h-32 rounded-lg object-contain" />
                      ) : (
                        <Upload className="w-8 h-8 text-muted-foreground" />
                      )}
                      <span className="text-sm text-muted-foreground">
                        {imagePreviewUrl ? "Tap to change image" : "Tap to upload an image"}
                      </span>
                    </button>

                    {isAnalyzingImage && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Identifying topics from image…
                      </div>
                    )}

                    {imageAnalysisError && !isAnalyzingImage && (
                      <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                        <span className="shrink-0 mt-0.5">⚠️</span>
                        <span>{imageAnalysisError}</span>
                      </div>
                    )}

                    {detectedTopics.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Detected topics — tap to select:</p>
                        <div className="flex flex-wrap gap-2">
                          {detectedTopics.map((topic) => (
                            <button
                              key={topic}
                              onClick={() => setSettings((s) => ({ ...s, topic }))}
                              className={`px-4 py-2.5 rounded-xl text-sm transition-colors min-h-[44px] ${
                                settings.topic === topic
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted hover:bg-accent active:bg-accent"
                              }`}
                            >
                              {topic}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {settings.topic && (
                  <p className="text-xs text-muted-foreground">
                    Selected topic:{" "}
                    <span className="font-medium text-foreground">{settings.topic}</span>
                  </p>
                )}
              </div>

              {/* Content Type */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Content Type</Label>
                <div className="flex flex-wrap gap-2">
                  {CONTENT_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => setSettings((s) => ({ ...s, contentType: type }))}
                      className={`px-4 py-2.5 rounded-xl text-sm capitalize transition-colors min-h-[44px] ${
                        settings.contentType === type
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted hover:bg-accent active:bg-accent"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!settings.topic}
              className="w-full h-14 text-base"
              size="lg"
            >
              Generate &amp; Listen
              <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          </div>
        )}

        {/* Loading */}
        {step === "loading" && (
          <div className="flex flex-col items-center justify-center py-20 gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-orange-100 flex items-center justify-center">
                <Headphones className="w-12 h-12 text-orange-400" />
              </div>
              <div className="absolute inset-0 rounded-full border-4 border-orange-200 border-t-orange-400 animate-spin" />
            </div>
            <div className="text-center space-y-1">
              <p className="font-semibold text-lg">{loadingMsg}</p>
              <p className="text-muted-foreground text-sm">
                Creating your personalized {settings.language} content…
              </p>
            </div>
          </div>
        )}

        {/* Listening */}
        {step === "listening" && content && (
          <div className="space-y-6">
            <div>
              <Badge className="mb-3 bg-orange-100 text-orange-700 border-orange-200">
                {settings.contentType} · {settings.level} · {settings.language}
              </Badge>
              <h1 className="text-2xl font-bold">{content.title}</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Listen carefully, then answer the comprehension questions.
              </p>
            </div>

            <Card className="overflow-hidden">
              <CardContent className="pt-6 pb-6 space-y-5">
                {IS_DEMO && (
                  <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <FlaskConical className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <span>
                      Demo mode — content is pre-written in English. Audio is read by
                      your device&apos;s built-in voice. Add a{" "}
                      <code className="bg-amber-100 px-0.5 rounded">GEMINI_API_KEY</code>{" "}
                      for real {settings.language} content.
                    </span>
                  </div>
                )}

                {useHtmlAudio && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    <Volume2 className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Powered by Gemini 3.8 TTS — natural {settings.language} voice</span>
                  </div>
                )}

                {/* Play button */}
                <div className="flex flex-col items-center gap-4">
                  <button
                    onClick={togglePlay}
                    className="w-20 h-20 rounded-full bg-orange-400 hover:bg-orange-500 active:bg-orange-600 flex items-center justify-center transition-colors shadow-lg"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <Pause className="w-8 h-8 text-white" />
                    ) : (
                      <Play className="w-8 h-8 text-white ml-1" />
                    )}
                  </button>
                  <div className="text-center">
                    <span className="text-2xl font-bold tabular-nums">{formatTime(displayCurrentTime)}</span>
                    <span className="text-muted-foreground text-sm"> / {formatTime(displayDuration)}</span>
                  </div>
                </div>

                <Progress value={progress} className="h-3" />

                {ttsError && (
                  <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    <span className="shrink-0 mt-0.5">⚠️</span>
                    <span>{ttsError}</span>
                  </div>
                )}

                <div className="flex justify-center">
                  <button
                    onClick={handleRestart}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-muted active:bg-muted transition-colors text-sm text-muted-foreground min-h-[44px]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Restart
                  </button>
                </div>

                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="w-full text-sm text-primary hover:underline min-h-[44px] text-center"
                >
                  {showTranscript ? "Hide" : "Show"} transcript
                </button>

                {showTranscript && (
                  <div className="bg-muted/50 rounded-xl p-4 text-sm leading-relaxed border">
                    {content.transcript}
                  </div>
                )}
              </CardContent>
            </Card>

            <Button onClick={() => setStep("quiz")} className="w-full h-14 text-base" size="lg">
              Take the Quiz
              <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          </div>
        )}

        {/* Quiz */}
        {step === "quiz" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold mb-1">Comprehension Quiz</h1>
              <p className="text-muted-foreground text-base">
                {questions.length} questions · Choose the best answer for each.
              </p>
            </div>
            <div className="space-y-5">
              {questions.map((q) => (
                <Card key={q.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-medium leading-snug">
                      {q.id}. {q.question}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {q.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAnswer(q.id, idx)}
                        className={`w-full text-left px-4 py-4 rounded-xl text-sm transition-colors border ${
                          userAnswers[q.id] === idx
                            ? "bg-primary text-primary-foreground border-primary"
                            : "hover:bg-muted active:bg-muted border-transparent bg-muted/40"
                        }`}
                      >
                        <span className="font-semibold mr-2">{String.fromCharCode(65 + idx)}.</span>
                        {opt}
                      </button>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button
              onClick={() => setStep("results")}
              disabled={Object.keys(userAnswers).length < questions.length}
              className="w-full h-14 text-base"
              size="lg"
            >
              Submit Answers
              <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          </div>
        )}

        {/* Results */}
        {step === "results" && (
          <div className="space-y-6">
            {(() => {
              const score = calculateScore();
              const pct = Math.round((score / questions.length) * 100);
              return (
                <>
                  <Card className="overflow-hidden">
                    <CardContent className="pt-10 pb-10 text-center space-y-3">
                      <div className="text-7xl font-bold text-orange-400 tabular-nums">
                        {score}/{questions.length}
                      </div>
                      <div className="text-2xl font-semibold">
                        {pct >= 80 ? "Excellent! 🎉" : pct >= 60 ? "Good Job! 👍" : "Keep Practicing 💪"}
                      </div>
                      <p className="text-muted-foreground text-base">{pct}% comprehension score</p>
                      <Progress value={pct} className="h-3 mt-2" />
                    </CardContent>
                  </Card>

                  {/* Full-script audio player */}
                  {content && (
                    <Card className="overflow-hidden">
                      <CardContent className="pt-5 pb-5 space-y-3">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <Volume2 className="w-4 h-4 text-orange-500" />
                          Listen to the full script
                        </div>
                        {audioUrl ? (
                          <audio
                            controls
                            src={audioUrl}
                            className="w-full h-10 rounded-lg"
                            style={{ accentColor: "#fb923c" }}
                          />
                        ) : (
                          <AudioScriptPlayer
                            transcript={content.transcript}
                            language={settings.language}
                            level={settings.level}
                          />
                        )}
                        <button
                          onClick={() => setShowTranscript(!showTranscript)}
                          className="w-full text-sm text-primary hover:underline min-h-[44px] text-center"
                        >
                          {showTranscript ? "Hide" : "Show"} transcript
                        </button>
                        {showTranscript && (
                          <div className="bg-muted/50 rounded-xl p-4 text-sm leading-relaxed border">
                            {content.transcript}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  <div className="space-y-4">
                    <h2 className="font-semibold text-lg">Answer Review</h2>
                    {questions.map((q) => {
                      const userAns = userAnswers[q.id];
                      const correct = q.correctIndex;
                      const isCorrect = userAns === correct;
                      return (
                        <Card key={q.id} className={`border-l-4 ${isCorrect ? "border-l-green-400" : "border-l-red-400"}`}>
                          <CardContent className="pt-4 space-y-2">
                            <div className="flex items-start gap-2">
                              {isCorrect ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                              )}
                              <p className="text-sm font-medium">{q.question}</p>
                            </div>
                            {!isCorrect && (
                              <div className="ml-7 space-y-1 text-sm">
                                <p className="text-red-500">Your answer: {q.options[userAns]}</p>
                                <p className="text-green-600">Correct: {q.options[correct]}</p>
                              </div>
                            )}
                            {isCorrect && (
                              <p className="ml-7 text-sm text-green-600">{q.options[correct]}</p>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  <div className="flex gap-3 pb-4">
                    <Button variant="outline" onClick={() => setStep("listening")} className="flex-1 h-12">
                      Listen Again
                    </Button>
                    <Button onClick={handleRetry} className="flex-1 h-12">
                      New Session
                    </Button>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </main>
    </div>
  );
}

// Fallback audio player using Web Speech API (shown on results when TTS API wasn't available)
function AudioScriptPlayer({
  transcript,
  language,
  level,
}: {
  transcript: string;
  language: Language;
  level: Level;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const LANG_BCP47: Record<Language, string> = {
    English: "en-US", French: "fr-FR", Spanish: "es-ES",
    Japanese: "ja-JP", Mandarin: "zh-CN", Vietnamese: "vi-VN",
  };

  useEffect(() => {
    return () => { window.speechSynthesis?.cancel(); };
  }, []);

  function toggle() {
    const synth = window.speechSynthesis;
    if (isPlaying) {
      synth.cancel();
      setIsPlaying(false);
      return;
    }
    const lang = LANG_BCP47[language] ?? "en-US";
    const utt = new SpeechSynthesisUtterance(transcript);
    utt.lang = lang;
    utt.rate = ["A1", "A2"].includes(level) ? 0.85 : 1.0;
    const voices = synth.getVoices();
    const match = voices.find((v) => v.lang.startsWith(lang.split("-")[0]));
    if (match) utt.voice = match;
    utt.onend = () => setIsPlaying(false);
    utt.onerror = () => setIsPlaying(false);
    utteranceRef.current = utt;
    synth.speak(utt);
    setIsPlaying(true);
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted hover:bg-accent text-sm font-medium transition-colors min-h-[44px]"
    >
      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      {isPlaying ? "Stop" : "Play"} script (device voice)
    </button>
  );
}
