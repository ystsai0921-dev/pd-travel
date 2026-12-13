"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  Flame,
  Globe,
  Languages,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from "lucide-react";
import type {
  DestinationLanguagePreset,
  RichLanguageScenario,
} from "@/lib/mcp/mocks/languageTutor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ChatMessage {
  id: string;
  role: "ai" | "user";
  text: string;
  romanization?: string;
  translationZh?: string;
  feedback?: {
    naturalnessScore: number;
    grammarFix: string;
    nativeTip: string;
  };
  streaming?: boolean;
}

interface LanguageSimulatorProps {
  scenarios: RichLanguageScenario[];
  destinationPresets: DestinationLanguagePreset[];
  initialLocalLang?: string;
}

const SPEECH_LOCALES: Record<string, string> = {
  en: "en-US",
  ja: "ja-JP",
  ko: "ko-KR",
  th: "th-TH",
  fr: "fr-FR",
};

// 排除 macOS 搞怪／機器人音效聲線，優先挑選自然人聲
const NOVELTY_VOICE_BLOCKLIST = [
  "albert",
  "bad news",
  "bahh",
  "bells",
  "boing",
  "bubbles",
  "cellos",
  "eddy",
  "flo",
  "good news",
  "grandma",
  "grandpa",
  "jester",
  "organ",
  "reed",
  "rocko",
  "sandy",
  "shelley",
  "superstar",
  "trinoids",
  "whisper",
  "wobble",
  "zarvox",
];

const PREFERRED_VOICES: Record<string, string[]> = {
  en: [
    "samantha",
    "google us english",
    "ava",
    "zoe",
    "allison",
    "siri",
    "alex",
    "karen",
    "daniel",
    "google uk english female",
    "microsoft aria",
    "microsoft jenny",
  ],
  ja: ["kyoko", "google 日本語", "o-ren", "hattori", "siri"],
  ko: ["yuna", "google 한국의", "siri"],
  th: ["kanya", "google ไทย", "siri"],
  fr: ["amélie", "thomas", "audrey", "google français", "siri"],
};

const SPEED_OPTIONS = [
  { value: 0.85, label: "慢速 0.85x" },
  { value: 1.0, label: "標準 1.0x" },
  { value: 1.15, label: "流利 1.15x" },
];

function getNaturalVoicesForLang(
  allVoices: SpeechSynthesisVoice[],
  langCode: string
): SpeechSynthesisVoice[] {
  const prefix = langCode.toLowerCase();
  const preferred = PREFERRED_VOICES[prefix] ?? [];

  const filtered = allVoices.filter((v) => {
    const vLang = v.lang.toLowerCase();
    const vName = v.name.toLowerCase();
    if (!vLang.startsWith(prefix)) return false;
    if (NOVELTY_VOICE_BLOCKLIST.some((bad) => vName.includes(bad))) return false;
    return true;
  });

  return filtered.sort((a, b) => {
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    const aRank = preferred.findIndex((p) => aName.includes(p));
    const bRank = preferred.findIndex((p) => bName.includes(p));
    if (aRank !== -1 && bRank !== -1) return aRank - bRank;
    if (aRank !== -1) return -1;
    if (bRank !== -1) return 1;
    // Prefer enhanced / premium / neural voices
    const aEnh = /enhanced|premium|neural|natural|google/.test(aName) ? 0 : 1;
    const bEnh = /enhanced|premium|neural|natural|google/.test(bName) ? 0 : 1;
    return aEnh - bEnh;
  });
}

const CATEGORIES = ["全部", "機場交通", "餐飲購物", "住宿緊急"] as const;

export function LanguageSimulator({
  scenarios,
  destinationPresets,
  initialLocalLang,
}: LanguageSimulatorProps) {
  const matchedPreset =
    destinationPresets.find((p) => p.langCode === initialLocalLang) ??
    destinationPresets[0];
  const [selectedPreset, setSelectedPreset] = useState<DestinationLanguagePreset>(
    matchedPreset
  );
  const [activeLang, setActiveLang] = useState<string>("en"); // 預設旅遊英語永遠開啟
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("全部");
  const [activeScenario, setActiveScenario] = useState<RichLanguageScenario>(
    scenarios[0]
  );
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [voiceEngine, setVoiceEngine] = useState<"cloud" | "local">("cloud");
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>("");
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildStarterMessage(scenarios[0], "en"),
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 載入瀏覽器自然語音清單（Chrome / Safari 採非同步載入）
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setAvailableVoices(voices);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const langVoices = getNaturalVoicesForLang(availableVoices, activeLang);

  // 切換語言時自動挑選最自然的預設聲線
  useEffect(() => {
    if (langVoices.length > 0) {
      const stillValid = langVoices.some((v) => v.voiceURI === selectedVoiceUri);
      if (!stillValid) {
        setSelectedVoiceUri(langVoices[0].voiceURI);
      }
    }
  }, [activeLang, availableVoices, langVoices, selectedVoiceUri]);

  function buildStarterMessage(
    scenario: RichLanguageScenario,
    lang: string
  ): ChatMessage {
    const starter = scenario.starterByLang[lang] ?? scenario.starterByLang.en;
    return {
      id: `starter-${scenario.id}-${lang}-${Date.now()}`,
      role: "ai",
      text: starter.text,
      romanization: starter.romanization,
      translationZh: starter.zh,
    };
  }

  function resetConversation(scenario: RichLanguageScenario, lang: string) {
    setActiveScenario(scenario);
    setActiveLang(lang);
    setMessages([buildStarterMessage(scenario, lang)]);
    setSpeechError(null);
  }

  async function speakText(text: string, langCode: string, messageId?: string) {
    setSpeechError(null);

    // 停止前一段播放
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    // 優先使用雲端自然語音（免下載系統語音包，英／日／韓／泰／法皆為道地母語發音）
    if (voiceEngine === "cloud") {
      try {
        setSpeakingId(messageId ?? text);
        const url = `/api/language/tts?lang=${encodeURIComponent(langCode)}&text=${encodeURIComponent(text)}`;
        const audio = new Audio(url);
        audio.playbackRate = speechRate;
        audioRef.current = audio;
        audio.onended = () => setSpeakingId(null);
        audio.onerror = () => {
          setSpeakingId(null);
          setSpeechError("雲端語音暫時無法連線，已自動切換本機語音試播。");
          speakWithLocalBrowser(text, langCode);
        };
        await audio.play();
        return;
      } catch {
        setSpeakingId(null);
        // Fallback to local browser TTS
      }
    }

    speakWithLocalBrowser(text, langCode);
  }

  function speakWithLocalBrowser(text: string, langCode: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechError("您的瀏覽器不支援語音朗讀。");
      return;
    }
    const voicesForLang = getNaturalVoicesForLang(
      window.speechSynthesis.getVoices(),
      langCode
    );
    if (voicesForLang.length === 0) {
      setSpeechError(
        `此電腦尚未下載「${langCode.toUpperCase()}」本機語音包，建議切換回「☁️ 雲端自然語音」。`
      );
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const chosenVoice =
      voicesForLang.find((v) => v.voiceURI === selectedVoiceUri) ?? voicesForLang[0];
    utterance.voice = chosenVoice;
    utterance.lang = chosenVoice.lang;
    utterance.rate = speechRate;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  function startVoiceInput() {
    setSpeechError(null);
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const SpeechRec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechError("此瀏覽器不支援語音辨識，建議使用 Chrome / Safari 或直接輸入文字。");
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = SPEECH_LOCALES[activeLang] ?? "en-US";
    recognition.interimResults = false;
    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => {
      setSpeechError("無法擷取麥克風語音，請確認麥克風權限或改用文字輸入。");
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  }

  async function sendMessage(overrideText?: string) {
    const content = (overrideText ?? inputText).trim();
    if (!content || isStreaming) return;

    setInputText("");
    setSpeechError(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: content,
    };
    const aiMsgId = `ai-${Date.now() + 1}`;
    const placeholderAi: ChatMessage = {
      id: aiMsgId,
      role: "ai",
      text: "",
      streaming: true,
    };

    setMessages((prev) => [...prev, userMsg, placeholderAi]);
    setIsStreaming(true);

    try {
      const res = await fetch("/api/language/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: activeScenario.id,
          targetLanguage: activeLang,
          userMessage: content,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("串流連線失敗");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalReply = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const raw of events) {
          const line = raw.trim();
          if (!line.startsWith("data:")) continue;
          const payload = JSON.parse(line.slice(5).trim()) as {
            type: "token" | "done";
            token?: string;
            romanization?: string;
            translationZh?: string;
            feedback?: ChatMessage["feedback"];
          };

          if (payload.type === "token" && payload.token) {
            finalReply += payload.token;
            const snapshot = finalReply;
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMsgId ? { ...m, text: snapshot } : m))
            );
          } else if (payload.type === "done") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMsgId
                  ? {
                      ...m,
                      romanization: payload.romanization,
                      translationZh: payload.translationZh,
                      feedback: payload.feedback,
                      streaming: false,
                    }
                  : m
              )
            );
          }
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsgId
            ? {
                ...m,
                text: "Oops! Connection hiccup—try sending that again!",
                translationZh: "連線小插曲，請再送出一次試試看！",
                streaming: false,
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  }

  const filteredScenarios =
    category === "全部"
      ? scenarios
      : scenarios.filter((s) => s.category === category);

  const quickReplies =
    activeLang === "en"
      ? activeScenario.quickRepliesEn
      : (activeScenario.quickRepliesLocal[activeLang] ?? activeScenario.quickRepliesEn);

  return (
    <div className="space-y-6">
      {/* Header + Daily 5-Minute Challenge Banner */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge variant="success">主軸二 · Situational Travel Language Bootcamp</Badge>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <Languages className="h-6 w-6 text-emerald-600" />
            旅遊英語 & 當地語言實戰對話模擬器
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            旅遊英語預設常駐，並依目的地動態解鎖當地語言。不背單字表，直接與 AI 角色扮演練口說！
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          className="border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100"
          onClick={() => {
            const random = scenarios[Math.floor(Math.random() * scenarios.length)];
            resetConversation(random, "en");
          }}
        >
          <Flame className="h-4 w-4 text-amber-600" />
          每日 5 分鐘隨機英語挑戰
        </Button>
      </div>

      {/* Dual-Language Switcher Bar */}
      <Card className="border-emerald-200/80 bg-emerald-50/40">
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-950">
              <Globe className="h-4 w-4 text-emerald-600" />
              選擇目的地解鎖當地語言：
            </span>
            {destinationPresets.map((preset) => {
              const isSelected = preset.langCode === selectedPreset.langCode;
              return (
                <button
                  key={preset.langCode}
                  type="button"
                  onClick={() => {
                    setSelectedPreset(preset);
                    if (activeLang !== "en") {
                      resetConversation(activeScenario, preset.langCode);
                    }
                  }}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-emerald-200 bg-white text-emerald-950 hover:bg-emerald-50"
                  }`}
                >
                  {preset.destination}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => resetConversation(activeScenario, "en")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeLang === "en"
                  ? "bg-slate-900 text-white"
                  : "border border-border bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              🇺🇸 旅遊英語（預設必備）
            </button>
            <button
              type="button"
              onClick={() => resetConversation(activeScenario, selectedPreset.langCode)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeLang === selectedPreset.langCode
                  ? "bg-emerald-600 text-white"
                  : "border border-border bg-white text-slate-700 hover:bg-emerald-50"
              }`}
            >
              🌏 {selectedPreset.langLabel}
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Main Split Workspace: Scenario Picker + Live Streaming Roleplay */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: 11 Scenarios */}
        <div className="space-y-3 lg:col-span-4">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition ${
                  category === cat
                    ? "bg-slate-900 text-white"
                    : "bg-secondary text-secondary-foreground hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
            {filteredScenarios.map((sc) => {
              const isCurrent = sc.id === activeScenario.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => resetConversation(sc, activeLang)}
                  className={`w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                    isCurrent
                      ? "border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-400"
                      : "border-border bg-card hover:border-emerald-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{sc.title}</span>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      {sc.role}
                    </Badge>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {(sc.starterByLang[activeLang] ?? sc.starterByLang.en).text}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Interactive Chat Simulator */}
        <Card className="flex flex-col lg:col-span-8">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MessageCircle className="h-5 w-5 text-emerald-600" />
                  {activeScenario.title}
                </CardTitle>
                <CardDescription>
                  AI 扮演：{activeScenario.role} · 目前練習語言：
                  <span className="font-semibold uppercase text-emerald-700">{activeLang}</span>
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setVoiceEngine((m) => (m === "cloud" ? "local" : "cloud"))
                  }
                  className="cursor-pointer rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                >
                  {voiceEngine === "cloud" ? "☁️ 雲端自然語音" : "💻 本機系統語音"}
                </button>
                {voiceEngine === "local" && langVoices.length > 0 && (
                  <select
                    aria-label="選擇語音聲線"
                    value={selectedVoiceUri}
                    onChange={(e) => setSelectedVoiceUri(e.target.value)}
                    className="max-w-[150px] cursor-pointer truncate rounded-md border border-border bg-white px-2 py-1 text-xs font-medium text-slate-700"
                  >
                    {langVoices.slice(0, 10).map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        🎙️ {v.name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const idx = SPEED_OPTIONS.findIndex((s) => s.value === speechRate);
                    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
                    setSpeechRate(next.value);
                  }}
                  className="cursor-pointer rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium hover:bg-slate-200"
                >
                  語速：{SPEED_OPTIONS.find((s) => s.value === speechRate)?.label ?? "標準 1.0x"}
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => resetConversation(activeScenario, activeLang)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  重新對話
                </Button>
              </div>
            </div>
          </CardHeader>

          {/* Messages Area */}
          <CardContent className="flex-1 space-y-4 overflow-y-auto p-4 max-h-[440px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-slate-900 text-white"
                      : "border border-border bg-slate-50 text-slate-900"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="leading-relaxed">
                      {msg.text}
                      {msg.streaming && (
                        <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-emerald-600 align-middle" />
                      )}
                    </p>
                    {msg.role === "ai" && !msg.streaming && msg.text && (
                      <button
                        type="button"
                        onClick={() => void speakText(msg.text, activeLang, msg.id)}
                        className={`shrink-0 cursor-pointer rounded-full p-1 transition ${
                          speakingId === msg.id
                            ? "bg-emerald-600 text-white"
                            : "text-emerald-700 hover:bg-emerald-100"
                        }`}
                        title="語音朗讀"
                        aria-label="語音朗讀此句"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {msg.romanization && (
                    <p className="mt-1 text-xs italic text-slate-500">{msg.romanization}</p>
                  )}
                  {msg.translationZh && (
                    <p className="mt-1.5 border-t border-slate-200/80 pt-1.5 text-xs text-slate-600">
                      中文：{msg.translationZh}
                    </p>
                  )}
                </div>

                {/* Inline Encouraging Coach Feedback */}
                {msg.feedback && (
                  <div className="mt-2 max-w-[88%] rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                    <div className="flex items-center gap-2 font-semibold">
                      <Award className="h-4 w-4 text-emerald-600" />
                      <span>語氣自然度：{msg.feedback.naturalnessScore} / 100</span>
                    </div>
                    <p className="mt-1">
                      <span className="font-semibold">回饋：</span>
                      {msg.feedback.grammarFix}
                    </p>
                    <p className="mt-1 flex items-start gap-1">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{msg.feedback.nativeTip}</span>
                    </p>
                  </div>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </CardContent>

          {/* Quick Reply Chips + Input Bar */}
          <div className="space-y-2.5 border-t border-border p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-muted-foreground">
                新手提示句（點擊即說）：
              </span>
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => void sendMessage(reply)}
                  className="cursor-pointer rounded-full border border-emerald-200 bg-emerald-50/60 px-2.5 py-1 text-xs text-emerald-900 transition hover:bg-emerald-100 disabled:opacity-50"
                >
                  {reply}
                </button>
              ))}
            </div>

            {speechError && (
              <p className="text-xs text-amber-700">{speechError}</p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="flex gap-2"
            >
              <Button
                type="button"
                variant={isListening ? "destructive" : "outline"}
                size="icon"
                onClick={startVoiceInput}
                disabled={isStreaming}
                title="語音輸入"
                aria-label="語音輸入"
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  activeLang === "en"
                    ? "用英文回覆（或按左邊麥克風開口說）..."
                    : `用 ${activeLang.toUpperCase()} 或簡單單字回覆...`
                }
                disabled={isStreaming}
              />
              <Button type="submit" disabled={isStreaming || !inputText.trim()}>
                {isStreaming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                送出
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
