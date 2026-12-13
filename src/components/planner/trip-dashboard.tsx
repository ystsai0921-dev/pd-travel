"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  CloudRain,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Heart,
  Languages,
  Loader2,
  Map,
  MapPin,
  MessageSquareText,
  Navigation,
  PlaneTakeoff,
  Plus,
  Printer,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  TrainFront,
  Trash2,
  Users,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import type { DomesticTransferMode, SelectedFlightPlan } from "@/lib/mcp/types";
import { findAirportByCode } from "@/lib/airports";
import type { UnifiedTripReport } from "@/lib/trip/generate-report";
import {
  loadSelectedFlight,
  saveSelectedFlight,
} from "@/lib/trip/selected-flight";
import { AirportCombobox } from "@/components/deals/airport-combobox";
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

interface TripDashboardProps {
  initialReport: UnifiedTripReport;
}

const COMPANION_OPTIONS: {
  value: "solo" | "couple" | "family" | "family_teens" | "seniors";
  label: string;
}[] = [
  { value: "solo", label: "🧍 獨旅" },
  { value: "couple", label: "💑 情侶" },
  { value: "family_teens", label: "👨‍👩‍👧‍👦 親子（青少年）" },
  { value: "family", label: "🧸 親子（幼童）" },
  { value: "seniors", label: "👴 長輩同行" },
];

const DIETARY_OPTIONS = ["不吃牛", "不吃豬", "素食友善", "無海鮮", "無堅果"];

const REFINE_SUGGESTIONS = [
  "早上晚一點出門（10:00 開始），步調輕鬆一點",
  "Day 6 改去函館看百萬夜景與朝市",
  "Day 9 安排日本環球影城 USJ",
  "Day 11 安排京都嵐山一日遊",
];

interface RefineMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  changedDays?: number[];
}

const DOMESTIC_TRANSFER_MODES: {
  value: DomesticTransferMode;
  label: string;
  sub: string;
  recommended?: boolean;
}[] = [
  {
    value: "hkd-itm",
    label: "✈️ 函館 HKD → 大阪伊丹 ITM",
    sub: "不走回頭路 · 1h35m（自動連動前日南下函館＋隔日朝市）",
    recommended: true,
  },
  {
    value: "cts-itm",
    label: "✈️ 新千歲 CTS → 大阪伊丹 ITM",
    sub: "ANA / JAL 含免費托運 · 2h 直飛",
    recommended: true,
  },
  {
    value: "cts-kix",
    label: "✈️ 新千歲 CTS → 關西 KIX",
    sub: "樂桃／捷星平價直飛 · 2h10m",
  },
  {
    value: "shinkansen",
    label: "🚄 JR 新幹線縱貫",
    sub: "約 9.5–10.5h · 適合中停東京",
  },
  {
    value: "ferry",
    label: "🚢 新日本海渡輪",
    sub: "約 20h · 船上過夜慢旅體驗",
  },
];

const WEEKDAYS_ZH = ["日", "一", "二", "三", "四", "五", "六"];

function formatTripDayDate(startDate: string, dayNum: number): string {
  const base = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) return "";
  base.setUTCDate(base.getUTCDate() + (dayNum - 1));
  const m = base.getUTCMonth() + 1;
  const d = base.getUTCDate();
  const w = WEEKDAYS_ZH[base.getUTCDay()];
  return `${m}/${d} (${w})`;
}

function getCityColorTheme(city: string): {
  card: string;
  selectedCard: string;
  badge: string;
  pill: string;
} {
  // 跨城移動日（如 札幌 → 大阪、函館 → 大阪、札幌 → 函館）
  if (city.includes("→")) {
    return {
      card: "border-violet-200 bg-violet-50/75 hover:border-violet-400 hover:bg-violet-50",
      selectedCard: "border-violet-500 bg-violet-100/80 ring-2 ring-violet-200 shadow-sm",
      badge: "border-violet-200 bg-violet-100 text-violet-900",
      pill: "border-violet-200 bg-violet-50 text-violet-900 hover:border-violet-400",
    };
  }
  if (/札幌|北海道/.test(city)) {
    return {
      card: "border-sky-200 bg-sky-50/70 hover:border-sky-400 hover:bg-sky-50",
      selectedCard: "border-sky-500 bg-sky-100/80 ring-2 ring-sky-200 shadow-sm",
      badge: "border-sky-200 bg-sky-100 text-sky-900",
      pill: "border-sky-200 bg-sky-50 text-sky-900 hover:border-sky-400",
    };
  }
  if (/函館/.test(city)) {
    return {
      card: "border-indigo-200 bg-indigo-50/70 hover:border-indigo-400 hover:bg-indigo-50",
      selectedCard: "border-indigo-500 bg-indigo-100/80 ring-2 ring-indigo-200 shadow-sm",
      badge: "border-indigo-200 bg-indigo-100 text-indigo-900",
      pill: "border-indigo-200 bg-indigo-50 text-indigo-900 hover:border-indigo-400",
    };
  }
  if (/大阪/.test(city)) {
    return {
      card: "border-amber-200 bg-amber-50/70 hover:border-amber-400 hover:bg-amber-50",
      selectedCard: "border-amber-500 bg-amber-100/80 ring-2 ring-amber-200 shadow-sm",
      badge: "border-amber-200 bg-amber-100 text-amber-900",
      pill: "border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-400",
    };
  }
  if (/京都/.test(city)) {
    return {
      card: "border-emerald-200 bg-emerald-50/70 hover:border-emerald-400 hover:bg-emerald-50",
      selectedCard: "border-emerald-500 bg-emerald-100/80 ring-2 ring-emerald-200 shadow-sm",
      badge: "border-emerald-200 bg-emerald-100 text-emerald-900",
      pill: "border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-400",
    };
  }
  if (/東京/.test(city)) {
    return {
      card: "border-rose-200 bg-rose-50/70 hover:border-rose-400 hover:bg-rose-50",
      selectedCard: "border-rose-500 bg-rose-100/80 ring-2 ring-rose-200 shadow-sm",
      badge: "border-rose-200 bg-rose-100 text-rose-900",
      pill: "border-rose-200 bg-rose-50 text-rose-900 hover:border-rose-400",
    };
  }
  return {
    card: "border-teal-200 bg-teal-50/65 hover:border-teal-400 hover:bg-teal-50",
    selectedCard: "border-teal-500 bg-teal-100/80 ring-2 ring-teal-200 shadow-sm",
    badge: "border-teal-200 bg-teal-100 text-teal-900",
    pill: "border-teal-200 bg-teal-50 text-teal-900 hover:border-teal-400",
  };
}

export function TripDashboard({ initialReport }: TripDashboardProps) {
  const [originCode, setOriginCode] = useState(initialReport.input.originCode);
  const [destinationCodes, setDestinationCodes] = useState<string[]>(
    initialReport.input.destinationCodes
  );
  const [startDate, setStartDate] = useState(initialReport.input.startDate);
  const [endDate, setEndDate] = useState(initialReport.input.endDate);
  const [passengers, setPassengers] = useState(initialReport.input.passengers);
  const [companionType, setCompanionType] = useState(
    initialReport.input.companionType
  );
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>(
    initialReport.input.dietaryRestrictions
  );
  const [transferDay, setTransferDay] = useState<number>(
    initialReport.input.transferDay ?? 7
  );
  const [domesticTransferMode, setDomesticTransferMode] =
    useState<DomesticTransferMode>(
      initialReport.input.domesticTransferMode ?? "hkd-itm"
    );
  const [selectedFlight, setSelectedFlight] = useState<SelectedFlightPlan | null>(
    null
  );

  // 載入使用者在 /deals 鎖定的真實航班；若是剛從 /deals 點「帶入行程重排」回來，自動重生成行程！
  useEffect(() => {
    const saved = loadSelectedFlight();
    if (saved) {
      setSelectedFlight(saved);
      if (
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("fromFlight") === "1"
      ) {
        void handleGenerate(saved);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 偵測目前輸入是否為「同國不同點進出（Open-Jaw）」，例如 CTS 進、KIX 出
  const openJawInfo = (() => {
    if (destinationCodes.length !== 2) return null;
    const ap1 = findAirportByCode(destinationCodes[0]);
    const ap2 = findAirportByCode(destinationCodes[1]);
    if (!ap1 || !ap2 || ap1.code === ap2.code || ap1.countryZh !== ap2.countryZh) {
      return null;
    }
    const s = new Date(`${startDate}T00:00:00Z`).getTime();
    const e = new Date(`${endDate}T00:00:00Z`).getTime();
    const totalDays =
      !Number.isNaN(s) && !Number.isNaN(e) && e > s
        ? Math.min(14, Math.max(3, Math.round((e - s) / 86400000) + 1))
        : 13;
    return { ap1, ap2, totalDays };
  })();

  const safeTransferDay = openJawInfo
    ? Math.min(openJawInfo.totalDays - 1, Math.max(2, transferDay))
    : transferDay;

  const [report, setReport] = useState<UnifiedTripReport>(initialReport);
  const [baseReport, setBaseReport] = useState<UnifiedTripReport>(initialReport);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refineInput, setRefineInput] = useState("");
  const [refining, setRefining] = useState(false);
  const [refineMessages, setRefineMessages] = useState<RefineMessage[]>([]);
  const [showJson, setShowJson] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [exportedNotion, setExportedNotion] = useState(false);
  const [selectedDayNum, setSelectedDayNum] = useState<number | null>(null);
  const [selectedPoiId, setSelectedPoiId] = useState<string | null>(null);
  const [copiedPlaceId, setCopiedPlaceId] = useState<string | null>(null);
  const [poiScope, setPoiScope] = useState<"all" | "day">("all");
  const detailPanelRef = useRef<HTMLDivElement | null>(null);
  const poiDetailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedDayNum !== null) {
      setPoiScope("day");
      if (detailPanelRef.current) {
        detailPanelRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    } else {
      setPoiScope("all");
    }
  }, [selectedDayNum]);

  useEffect(() => {
    if (selectedPoiId !== null && poiDetailRef.current) {
      poiDetailRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [selectedPoiId]);

  async function handleGenerate(overrideFlight?: SelectedFlightPlan | null) {
    setLoading(true);
    setError(null);
    const flightToUse =
      overrideFlight !== undefined ? overrideFlight : selectedFlight;
    try {
      const res = await fetch("/api/trip/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originCode,
          destinationCodes,
          startDate,
          endDate,
          passengers,
          companionType,
          dietaryRestrictions,
          ...(openJawInfo
            ? {
                transferDay: safeTransferDay,
                domesticTransferMode,
              }
            : {}),
          ...(flightToUse ? { selectedFlight: flightToUse } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error ?? "生成報告失敗，請稍後再試");
      } else {
        setReport(json.report);
        setBaseReport(json.report);
        setHasGenerated(true);
        setSelectedDayNum(null);
        setSelectedPoiId(null);
        setRefineMessages([]);
      }
    } catch {
      setError("連線發生問題，請稍後再試");
    } finally {
      setLoading(false);
    }
  }

  async function handleRefineSubmit(overrideText?: string) {
    const instruction = (overrideText ?? refineInput).trim();
    if (!instruction || refining) return;

    setRefineInput("");
    setRefining(true);
    setRefineMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: instruction },
    ]);

    try {
      const res = await fetch("/api/trip/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruction, report }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setRefineMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: json.error ?? "調整失敗，請換個方式描述再試一次。",
          },
        ]);
      } else {
        setReport(json.updatedReport);
        const days: number[] = Array.isArray(json.changedDays) ? json.changedDays : [];
        setRefineMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: json.assistantReply,
            changedDays: days,
          },
        ]);
        if (days.length === 1) {
          setSelectedDayNum(days[0]);
        }
      }
    } catch {
      setRefineMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", text: "連線發生問題，請稍後再試。" },
      ]);
    } finally {
      setRefining(false);
    }
  }

  function toggleDietary(item: string) {
    setDietaryRestrictions((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  function addDestination() {
    if (destinationCodes.length >= 4) return;
    const fallback = destinationCodes.includes("KIX") ? "ICN" : "KIX";
    setDestinationCodes((prev) => [...prev, fallback]);
  }

  function removeDestination(idx: number) {
    if (destinationCodes.length <= 1) return;
    setDestinationCodes((prev) => prev.filter((_, i) => i !== idx));
  }

  async function copySchemaJson() {
    await navigator.clipboard.writeText(JSON.stringify(report, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 1800);
  }

  function buildNotionMarkdown(): string {
    const lines: string[] = [
      `# ✈️ PD Travel 行程手冊：${report.summary.routeTitle}`,
      `> 📅 日期：${report.input.startDate} ~ ${report.input.endDate}（共 ${report.summary.days} 天）｜👥 ${report.input.passengers} 人｜資料檢索：${new Date(report.generatedAt).toLocaleString("zh-TW")}`,
      "",
      "## 1. 機票與交通省錢攻略",
      `- 最佳彈性日期建議：${report.flightDeals.data.cheapestDateSuggestion}`,
      `- 購買時機：${report.flightDeals.data.aiMoneySavingStrategy.bestBuyWindow}`,
      `- 信用卡回饋：${report.flightDeals.data.aiMoneySavingStrategy.creditCardTip}`,
      "",
      "## 2. 每日行程建議",
      ...report.localPoi.data.dailyItinerary.map((d) => {
        const dateLabel = formatTripDayDate(report.input.startDate, d.day);
        return `### Day ${d.day} ${dateLabel}｜${d.city}：${d.theme}\n- 早：${d.morning}\n- 午：${d.afternoon}\n- 晚：${d.evening}`;
      }),
      "",
      "## 3. 節日人潮預警與文化禁忌",
      ...report.cultureCalendar.data.alerts.map(
        (a) => `- ⚠️ **${a.name}**：${a.crowdAlert}（避坑：${a.avoidanceTip}）`
      ),
      ...report.cultureCalendar.data.culturalTaboos.map((t) => `- [ ] 禮儀提醒：${t}`),
      "",
      "## 4. 誠實豆沙包（地雷避坑）",
      ...report.socialSentiment.data.pitfallRadar.map(
        (p) => `- 🚨 **${p.placeName}**：${p.honestSummary} → 替代解法：${p.workaround}`
      ),
    ];
    return lines.join("\n");
  }

  async function handleExportNotion() {
    const md = buildNotionMarkdown();
    try {
      await navigator.clipboard.writeText(md);
    } catch {
      // ignore clipboard errors
    }
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `PD-Travel-${report.summary.primaryDestinationName}-${report.input.startDate}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setExportedNotion(true);
    setTimeout(() => setExportedNotion(false), 2200);
  }

  function buildGoogleMapsRouteUrl(): string {
    const places = report.localPoi.data.items.map(
      (p) => `${report.summary.primaryDestinationName} ${p.name}`
    );
    if (places.length === 0) {
      return `https://www.google.com/maps/search/${encodeURIComponent(report.summary.primaryDestinationName)}`;
    }
    const origin = encodeURIComponent(places[0]);
    const destination = encodeURIComponent(places[places.length - 1]);
    const waypoints = places
      .slice(1, -1)
      .map((p) => encodeURIComponent(p))
      .join("|");
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints ? `&waypoints=${waypoints}` : ""}&travelmode=transit`;
  }

  const topDeal = report.flightDeals.data.options[0];
  const dealsHref = (() => {
    const legsParam = report.flightDeals.data.query.legs
      .map((l) => `${l.from.toUpperCase()}-${l.to.toUpperCase()}-${l.date}`)
      .join(",");
    return `/deals?legs=${encodeURIComponent(legsParam)}&passengers=${report.input.passengers}`;
  })();
  const languageHref = `/language?lang=${encodeURIComponent(report.languagePack.localLangCode)}`;
  const allSources = [
    ...report.flightDeals.sources,
    ...report.localPoi.sources,
    ...report.cultureCalendar.sources,
    ...report.socialSentiment.sources,
  ];

  return (
    <div className="space-y-7">
      {/* Hero: Central AI One-Stop Trip Generator */}
      <section
        id="planner"
        className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 p-5 text-white shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-sky-400/30 bg-sky-500/20 text-sky-200">
              <Sparkles className="h-3.5 w-3.5" />
              AI 一站式情報整合引擎 · 5 大 MCP 並行檢索
            </Badge>
          </div>
          {hasGenerated && (
            <span className="text-xs text-slate-300">
              檢索時間：{new Date(report.generatedAt).toLocaleString("zh-TW")}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
          輸入日期與地點，一鍵生成機票攻略、景點美食、人潮避坑與當地語言包
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
          支援 AB 往返與多點行程（A-B-C-A）。也可直接從上方進入獨立的「便宜機票／車票」或「每日 5 分鐘旅遊英語」。
        </p>

        {/* Interactive Form */}
        <div className="mt-5 space-y-4 rounded-xl bg-white p-4 text-slate-900 shadow-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                出發地（代碼或中文）
              </label>
              <AirportCombobox
                value={originCode}
                onChange={setOriginCode}
                placeholder="TPE 或 台北"
              />
            </div>

            <div className="space-y-2 sm:col-span-5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-600">
                  目的地（支援多點停留）
                </label>
                {destinationCodes.length < 4 && (
                  <button
                    type="button"
                    onClick={addDestination}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    新增停留點
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {destinationCodes.map((code, idx) => (
                  <div key={idx} className="flex items-start gap-1">
                    <div className="flex-1">
                      <AirportCombobox
                        value={code}
                        onChange={(next) =>
                          setDestinationCodes((prev) =>
                            prev.map((c, i) => (i === idx ? next : c))
                          )
                        }
                        placeholder="TYO 或 東京"
                      />
                    </div>
                    {destinationCodes.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeDestination(idx)}
                        className="mt-0.5 h-9 w-9 shrink-0"
                        aria-label="移除停留點"
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                出發日期
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                回程日期
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Open-Jaw Domestic Inter-City Transfer Pre-Selection (shown BEFORE generating!) */}
          {openJawInfo && (
            <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-indigo-950">
                  <Badge variant="info" className="bg-indigo-600 text-white border-transparent">
                    國際開口識別
                  </Badge>
                  <span>
                    已自動識別為「{openJawInfo.ap1.code} {openJawInfo.ap1.cityZh}進、
                    {openJawInfo.ap2.code} {openJawInfo.ap2.cityZh}出」—
                    請先選擇國內跨城方案與移動日（會直接連動每日行程）：
                  </span>
                </div>
              </div>

              {/* Transfer Day Picker + Split Preview */}
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-2 font-semibold text-indigo-950">
                  <span>📅 跨城移動日：</span>
                  <select
                    value={safeTransferDay}
                    onChange={(e) => setTransferDay(Number(e.target.value))}
                    className="cursor-pointer rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                  >
                    {Array.from(
                      { length: Math.max(1, openJawInfo.totalDays - 2) },
                      (_, i) => i + 2
                    ).map((d) => (
                      <option key={d} value={d}>
                        Day {d} · {formatTripDayDate(startDate, d)}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-800 border border-indigo-200">
                  {openJawInfo.ap1.cityZh} {safeTransferDay - 1} 天 → Day{" "}
                  {safeTransferDay} 跨城 → {openJawInfo.ap2.cityZh}{" "}
                  {openJawInfo.totalDays - safeTransferDay} 天
                </span>
              </div>

              {/* Domestic Transfer Mode Options */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {DOMESTIC_TRANSFER_MODES.map((m) => {
                  const active = domesticTransferMode === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setDomesticTransferMode(m.value)}
                      className={`cursor-pointer rounded-xl border p-2.5 text-left transition ${
                        active
                          ? "border-indigo-600 bg-white ring-2 ring-indigo-200 shadow-xs"
                          : "border-indigo-200/70 bg-white/75 hover:border-indigo-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900">
                          {m.label}
                        </span>
                        {m.recommended && (
                          <Badge variant="success" className="text-[10px]">
                            推薦
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600">{m.sub}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Locked Real Flight Banner (synced from /deals) */}
          {selectedFlight && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50/80 px-3.5 py-2.5 text-xs text-emerald-950">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success">✈️ 已鎖定真實航班</Badge>
                <span className="font-bold">{selectedFlight.airline}</span>
                <span>
                  去程 {selectedFlight.outboundDepartTime} → 落地{" "}
                  <strong>{selectedFlight.outboundArriveTime}</strong>
                </span>
                <span>｜</span>
                <span>
                  回程 <strong>{selectedFlight.returnDepartTime}</strong> 起飛
                </span>
                {selectedFlight.totalPriceTwd && (
                  <span className="font-bold text-emerald-800">
                    （總價 NT${selectedFlight.totalPriceTwd.toLocaleString()}）
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  saveSelectedFlight(null);
                  setSelectedFlight(null);
                }}
                className="cursor-pointer font-semibold text-emerald-800 underline hover:text-red-700"
              >
                解除鎖定
              </button>
            </div>
          )}

          {/* Companion + Dietary + Generate CTA */}
          <div className="flex flex-col gap-3 border-t border-border pt-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  min={1}
                  max={9}
                  value={passengers}
                  onChange={(e) =>
                    setPassengers(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="h-8 w-14 text-center"
                />
                <span className="text-xs text-muted-foreground">人</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {COMPANION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCompanionType(opt.value)}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      companionType === opt.value
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-border bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] font-medium text-muted-foreground">
                  飲食過濾：
                </span>
                {DIETARY_OPTIONS.map((item) => {
                  const active = dietaryRestrictions.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleDietary(item)}
                      className={`cursor-pointer rounded-full border px-2 py-0.5 text-[11px] font-medium transition ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-border bg-white text-slate-600 hover:border-emerald-300"
                      }`}
                    >
                      {active ? "✓ " : ""}
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              type="button"
              size="lg"
              onClick={() => void handleGenerate()}
              disabled={loading}
              className="shrink-0 bg-sky-600 text-white hover:bg-sky-500"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              一鍵生成全方位情報
            </Button>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
        </div>
      </section>

      {/* Only display all generated intelligence sections after clicking "一鍵生成全方位情報" */}
      {hasGenerated && (
        <>
      {/* Report Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              {report.summary.routeTitle}
            </h2>
            <Badge variant="info">{report.summary.days} 天行程</Badge>
            {report.summary.isMultiCity && (
              <Badge variant="success">多點開口最佳化</Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            已同步整合：機票交通比價、在地景點美食排程、節日人潮預警、KOL 精選／誠實豆沙包、與目的地語言包
          </p>
        </div>
        <div className="print:hidden flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleExportNotion()}
          >
            {exportedNotion ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            {exportedNotion ? "已複製並下載 Notion (.md)" : "匯出 Notion (.md)"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            列印 / 存成 PDF
          </Button>
          <a
            href={buildGoogleMapsRouteUrl()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground shadow-xs transition hover:bg-secondary"
          >
            <Map className="h-3.5 w-3.5 text-emerald-600" />
            Google Maps 路線
          </a>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowJson((v) => !v)}
          >
            <Code2 className="h-4 w-4" />
            {showJson ? "隱藏 JSON" : "JSON"}
          </Button>
        </div>
      </div>

      {/* Optional Structured JSON Schema Drawer */}
      {showJson && (
        <Card className="border-slate-800 bg-slate-950 text-slate-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-sky-300">
              UnifiedTripReport (JSON Schema v{report.schemaVersion})
            </CardTitle>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => void copySchemaJson()}
            >
              {copiedJson ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedJson ? "已複製" : "複製 JSON"}
            </Button>
          </CardHeader>
          <CardContent>
            <pre className="max-h-72 overflow-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-emerald-200">
              {JSON.stringify(report, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Dual-Core Quick Cards (Flight Deals + Unlocked Language Pack) */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="border-sky-200/80 bg-gradient-to-b from-sky-50/50 to-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <Badge variant="info">主軸一 · 機票與交通摘要</Badge>
              <Link
                href={dealsHref}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
              >
                深入比價與調整 <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <CardTitle className="mt-1 flex items-center gap-2 text-lg">
              <PlaneTakeoff className="h-5 w-5 text-sky-600" />
              {topDeal ? `${topDeal.airline} · 最低 NT$${topDeal.priceTwd.toLocaleString()}/人` : "機票方案"}
            </CardTitle>
            <CardDescription>
              {report.flightDeals.data.cheapestDateSuggestion}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-slate-700">
            {report.flightDeals.data.isOpenJaw && report.flightDeals.data.openJawSummary && (
              <p className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-2.5 text-indigo-950">
                <span className="font-semibold">不同點進出（Open-Jaw）：</span>
                國際段僅需查「{report.flightDeals.data.query.legs[0]?.from}→
                {report.flightDeals.data.query.legs[0]?.to}」與「
                {report.flightDeals.data.query.legs[1]?.from}→
                {report.flightDeals.data.query.legs[1]?.to}」兩段！
              </p>
            )}
            <p className="rounded-lg bg-white p-2.5 border border-border">
              <span className="font-semibold text-slate-900">AI 省錢訣竅：</span>
              {report.flightDeals.data.aiMoneySavingStrategy.promoHint}
            </p>
            {report.flightDeals.data.domesticTransfer && (
              <div className="rounded-lg border border-border bg-white p-2.5">
                <div className="font-semibold text-slate-900">
                  🚆 國內段交通（{report.flightDeals.data.domesticTransfer.routeLabel}）：
                </div>
                <ul className="mt-1 space-y-1 text-slate-600">
                  {report.flightDeals.data.domesticTransfer.options.slice(0, 2).map((opt) => (
                    <li key={opt.title} className="flex items-center justify-between gap-2">
                      <span className="truncate">• {opt.title}</span>
                      <span className="shrink-0 font-semibold text-indigo-700">
                        {opt.priceTwdRange}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-emerald-200/80 bg-gradient-to-b from-emerald-50/50 to-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <Badge variant="success">主軸二 · 已解鎖當地語言</Badge>
              <Link
                href={languageHref}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                開始口說模擬 <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <CardTitle className="mt-1 flex items-center gap-2 text-lg">
              <Languages className="h-5 w-5 text-emerald-600" />
              旅遊英語 (EN) + {report.languagePack.localLangLabel}
            </CardTitle>
            <CardDescription>
              已依目的地「{report.summary.primaryDestinationName}」自動載入高頻實戰情境
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {report.languagePack.sampleScenarios.map((sc) => (
              <Link key={sc.id} href="/language">
                <Badge
                  variant="outline"
                  className="cursor-pointer bg-white hover:border-emerald-400 hover:bg-emerald-50"
                >
                  🗣️ {sc.title}
                </Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Module 3: Festival, Crowd Alert & Cultural Taboos */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="border-amber-300/80 bg-amber-50/40 lg:col-span-7">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Badge variant="warning">
                <AlertTriangle className="h-3.5 w-3.5" />
                節日與人潮擁擠預警
              </Badge>
              <CalendarClock className="h-4 w-4 text-amber-700" />
            </div>
            <CardTitle className="mt-1 text-lg text-amber-950">
              避坑排程建議（{report.input.startDate} ~ {report.input.endDate}）
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.cultureCalendar.data.alerts.map((alert) => (
              <div
                key={alert.name}
                className="space-y-2 rounded-xl border border-amber-200 bg-white p-3.5 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{alert.name}</span>
                  <Badge variant={alert.severity === "high" ? "danger" : "warning"}>
                    {alert.severity === "high" ? "高度擁擠警告" : "人潮留意"}
                  </Badge>
                </div>
                <p className="text-slate-700">{alert.crowdAlert}</p>
                <div className="grid grid-cols-1 gap-2 pt-1 text-xs sm:grid-cols-2">
                  <div className="rounded-lg bg-amber-50 p-2.5 text-amber-950">
                    <span className="font-semibold">⏰ 錯峰建議：</span>
                    {alert.avoidanceTip}
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-950">
                    <span className="font-semibold">🗺️ 冷門替代：</span>
                    {alert.alternativeSpot}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <Badge variant="secondary" className="w-fit">
              文化禁忌與禮儀速記
            </Badge>
            <CardTitle className="mt-1 text-lg">
              {report.summary.primaryDestinationName} 必知風俗提醒
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {report.cultureCalendar.data.culturalTaboos.map((taboo, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-lg border border-border bg-slate-50/70 p-2.5"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <p className="text-slate-700">{taboo}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Module 2: Auto Daily Itinerary + POI & Food Explorer */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <Utensils className="h-5 w-5 text-sky-600" />
              自動排程 × 景點美食探索（在地人比例指標）
            </h3>
            <p className="text-xs text-muted-foreground">
              {report.localPoi.data.dailyItinerary[0]?.companionNote}
              {report.localPoi.data.appliedDietaryFilters.length > 0 &&
                ` · 已套用飲食過濾：${report.localPoi.data.appliedDietaryFilters.join("、")}`}
            </p>
          </div>
        </div>

        {/* Interactive Conversational Itinerary Adjustment Box */}
        <Card className="print:hidden border-sky-200 bg-sky-50/40">
          <CardContent className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <MessageSquareText className="h-4 w-4 text-sky-600" />
                AI 行程對話微調（直接輸入想法即時調整排程）
              </div>
              {refineMessages.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setReport(baseReport);
                    setRefineMessages([]);
                    setSelectedDayNum(null);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  還原初始排程
                </Button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {REFINE_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={refining}
                  onClick={() => void handleRefineSubmit(s)}
                  className="cursor-pointer rounded-full border border-sky-200 bg-white px-2.5 py-1 text-xs font-medium text-sky-900 transition hover:border-sky-400 hover:bg-sky-50 disabled:opacity-50"
                >
                  ✨ {s}
                </button>
              ))}
            </div>

            {refineMessages.length > 0 && (
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-border bg-white p-3 text-xs">
                {refineMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[90%] rounded-xl px-3 py-2 ${
                        m.role === "user"
                          ? "bg-slate-900 text-white"
                          : "border border-sky-100 bg-sky-50 text-slate-800"
                      }`}
                    >
                      <p className="leading-relaxed">{m.text}</p>
                      {m.changedDays && m.changedDays.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {m.changedDays.slice(0, 6).map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setSelectedDayNum(d)}
                              className="cursor-pointer rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-sky-500"
                            >
                              查看 Day {d} →
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleRefineSubmit();
              }}
              className="flex gap-2"
            >
              <Input
                value={refineInput}
                onChange={(e) => setRefineInput(e.target.value)}
                placeholder="輸入想調整的內容（例：Day 9 排環球影城、早上 10 點再出門、想多吃拉麵）..."
                className="bg-white"
                disabled={refining}
              />
              <Button
                type="submit"
                disabled={refining || !refineInput.trim()}
                className="shrink-0 bg-sky-600 text-white hover:bg-sky-500"
              >
                {refining ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                調整排程
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Sticky Mobile-Friendly Day Quick-Jump Bar (thumb swipe across 13 days) */}
        <div className="print:hidden sticky top-[64px] z-30 -mx-3.5 border-y border-border/80 bg-background/95 px-3.5 py-2.5 backdrop-blur-md sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelectedDayNum(null)}
              className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                selectedDayNum === null
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-border bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              全部天數
            </button>
            {report.localPoi.data.dailyItinerary.map((slot) => {
              const isSelected = selectedDayNum === slot.day;
              const dateLabel = formatTripDayDate(report.input.startDate, slot.day);
              const theme = getCityColorTheme(slot.city);
              return (
                <button
                  key={`pill-${slot.day}`}
                  type="button"
                  onClick={() =>
                    setSelectedDayNum((prev) => (prev === slot.day ? null : slot.day))
                  }
                  className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    isSelected
                      ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                      : theme.pill
                  }`}
                >
                  Day {slot.day} · {dateLabel} · {slot.city}
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Itinerary Strip (clickable cards -> expand rich detail drawer; compact on mobile when a day is open) */}
        <div
          className={`grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 ${
            selectedDayNum !== null ? "hidden md:grid" : "grid"
          }`}
        >
          {report.localPoi.data.dailyItinerary.map((slot) => {
            const isSelected = selectedDayNum === slot.day;
            const dateLabel = formatTripDayDate(report.input.startDate, slot.day);
            const theme = getCityColorTheme(slot.city);
            return (
              <button
                key={slot.day}
                type="button"
                onClick={() =>
                  setSelectedDayNum((prev) => (prev === slot.day ? null : slot.day))
                }
                className={`group flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition ${
                  isSelected ? theme.selectedCard : `${theme.card} hover:shadow-xs`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <Badge variant={isSelected ? "default" : "info"} className="w-fit">
                        Day {slot.day}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-700">
                        {dateLabel}
                      </span>
                    </div>
                    <Badge className={`text-[10px] ${theme.badge}`}>
                      {slot.city}
                    </Badge>
                  </div>
                  <h4 className="mt-2 text-sm font-semibold text-slate-900">
                    {slot.theme}
                  </h4>
                  <div className="mt-2 space-y-1 text-xs text-slate-700">
                    <p className="line-clamp-2">
                      <span className="font-semibold text-slate-900">早：</span>
                      {slot.morning}
                    </p>
                    <p className="line-clamp-2">
                      <span className="font-semibold text-slate-900">午：</span>
                      {slot.afternoon}
                    </p>
                    <p className="line-clamp-2">
                      <span className="font-semibold text-slate-900">晚：</span>
                      {slot.evening}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2 text-[11px] font-semibold text-sky-700">
                  <span>{isSelected ? "已展開詳情" : "點選查看詳細時間軸"}</span>
                  {isSelected ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 transition group-hover:translate-y-0.5" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Expanded Day Detail Panel */}
        {(() => {
          const activeSlot = report.localPoi.data.dailyItinerary.find(
            (s) => s.day === selectedDayNum
          );
          if (!activeSlot) return null;
          const totalDaysCount = report.localPoi.data.dailyItinerary.length;
          return (
            <div ref={detailPanelRef} className="mx-auto max-w-5xl scroll-mt-20">
              <Card className="border-sky-300 bg-white shadow-md">
              <CardHeader className="border-b border-border bg-sky-50/50 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">
                      Day {activeSlot.day} ·{" "}
                      {formatTripDayDate(report.input.startDate, activeSlot.day)}
                    </Badge>
                    <Badge variant="info">{activeSlot.city}</Badge>
                    <CardTitle className="text-lg">{activeSlot.theme}</CardTitle>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={activeSlot.day <= 1}
                      onClick={() => setSelectedDayNum(activeSlot.day - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      前一天
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={activeSlot.day >= totalDaysCount}
                      onClick={() => setSelectedDayNum(activeSlot.day + 1)}
                    >
                      下一天
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedDayNum(null)}
                      aria-label="收合行程詳情"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
                {/* Timeline */}
                <div className="space-y-3 lg:col-span-7">
                  <h5 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <Clock className="h-4 w-4 text-sky-600" />
                    本日詳細時間軸建議
                  </h5>
                  <div className="space-y-2.5 border-l-2 border-sky-200 pl-4">
                    {activeSlot.timeline.map((step, i) => (
                      <div key={i} className="space-y-1.5">
                        {step.transitFromPrev && (
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 px-2.5 py-0.5 text-[11px] font-medium text-indigo-900">
                            <span>↓ 交通：</span>
                            <span>{step.transitFromPrev}</span>
                          </div>
                        )}
                        <div className="relative rounded-xl border border-border bg-slate-50/70 p-3 text-xs">
                          <span className="absolute top-3.5 -left-[22px] h-2.5 w-2.5 rounded-full bg-sky-600 ring-4 ring-white" />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sky-800">{step.time}</span>
                            <div className="flex items-center gap-1.5">
                              {step.estimatedCostTwd && (
                                <Badge variant="outline" className="text-[10px]">
                                  約 NT${step.estimatedCostTwd} / 人
                                </Badge>
                              )}
                              {step.navUrl && (
                                <a
                                  href={step.navUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full bg-sky-600 px-2.5 py-0.5 text-[11px] font-semibold text-white transition hover:bg-sky-500 active:scale-95"
                                >
                                  <Navigation className="h-3 w-3" />
                                  導航
                                </a>
                              )}
                            </div>
                          </div>
                          <div className="mt-1 text-sm font-semibold text-slate-900">
                            {step.activity}
                          </div>
                          <p className="mt-0.5 leading-relaxed text-slate-600">
                            {step.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Practical Info Column */}
                <div className="space-y-3 text-xs lg:col-span-5">
                  <div className="rounded-xl border border-border bg-slate-50 p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <TrainFront className="h-4 w-4 text-sky-600" />
                      本日交通與動線攻略
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-700">
                      {activeSlot.transitGuide}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-950">
                      <Wallet className="h-4 w-4 text-emerald-600" />
                      當日預估花費（餐食＋交通＋門票）
                    </div>
                    <p className="mt-1 text-sm font-bold text-emerald-800">
                      約 NT$ {activeSlot.estimatedDailyBudgetTwd.toLocaleString()} / 人
                      {report.input.passengers > 1 && (
                        <span className="ml-1.5 text-xs font-medium text-emerald-700">
                          （{report.input.passengers} 人合計約 NT$
                          {(
                            activeSlot.estimatedDailyBudgetTwd * report.input.passengers
                          ).toLocaleString()}
                          ）
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-amber-950">
                      <Sparkles className="h-4 w-4 text-amber-600" />
                      行家小撇步
                    </div>
                    <p className="mt-1 leading-relaxed text-amber-950">
                      {activeSlot.proTip}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-slate-50 p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <CloudRain className="h-4 w-4 text-slate-600" />
                      雨天備案
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-700">
                      {activeSlot.rainyBackup}
                    </p>
                  </div>

                  <a
                    href={activeSlot.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    <Map className="h-4 w-4" />
                    在 Google Maps 開啟本日景點動線
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </CardContent>
            </Card>
            </div>
          );
        })()}

        {/* Contextual Scope Bar for POI & Dining Recommendations */}
        {(() => {
          const activeSlot = report.localPoi.data.dailyItinerary.find(
            (s) => s.day === selectedDayNum
          );
          const dayPoiIds = activeSlot?.featuredPoiIds ?? [];
          const highlightIds =
            report.localPoi.data.highlightPoiIds ??
            report.localPoi.data.items.slice(0, 6).map((p) => p.id);

          const displayedPois =
            poiScope === "day" && activeSlot && dayPoiIds.length > 0
              ? dayPoiIds
                  .map((id) => report.localPoi.data.items.find((p) => p.id === id))
                  .filter((p): p is NonNullable<typeof p> => Boolean(p))
              : highlightIds
                  .map((id) => report.localPoi.data.items.find((p) => p.id === id))
                  .filter((p): p is NonNullable<typeof p> => Boolean(p));

          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">
                      {poiScope === "day" && activeSlot
                        ? `📌 Day ${activeSlot.day} · ${formatTripDayDate(report.input.startDate, activeSlot.day)}（${activeSlot.city}）專屬深度推薦（${displayedPois.length} 項）`
                        : `🌏 全行程必去 6 大精選（${report.localPoi.data.destination}）`}
                    </h4>
                    {activeSlot && poiScope === "day" && (
                      <Badge variant="info">
                        已連動 Day {activeSlot.day} 行程
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {poiScope === "day" && activeSlot
                      ? `全行程共收錄 ${report.localPoi.data.items.length} 處景點美食；以下為 Day ${activeSlot.day} 精選 6 項深度圖文。`
                      : `已從全行程 ${report.localPoi.data.items.length} 處景點美食中精選 6 大亮點；點選上方任一天行程卡片，即可展開該日專屬 6 項推薦！`}
                  </p>
                </div>

                {activeSlot && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPoiScope("day")}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        poiScope === "day"
                          ? "border-sky-600 bg-sky-600 text-white"
                          : "border-border bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      Day {activeSlot.day} 專屬 6 項
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoiScope("all")}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        poiScope === "all"
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-border bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      全行程精選 6 項
                    </button>
                  </div>
                )}
              </div>

              {/* POI & Dining Cards (with photos + clickable expanded detail view) */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {displayedPois.map((poi) => {
                  const isSelected = selectedPoiId === poi.id;
                  const isDayHighlight = activeSlot && dayPoiIds.includes(poi.id);
                  return (
                    <div
                      key={poi.id}
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        setSelectedPoiId((prev) => (prev === poi.id ? null : poi.id))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedPoiId((prev) => (prev === poi.id ? null : poi.id));
                        }
                      }}
                      className={`group flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border bg-card text-left transition ${
                        isSelected
                          ? "border-sky-500 ring-2 ring-sky-200 shadow-md"
                          : "border-border shadow-xs hover:border-sky-300 hover:shadow-sm"
                      }`}
                    >
                      <div>
                        {/* Cover Photo */}
                        <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={poi.imageUrl}
                            alt={poi.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                            <Badge
                              variant={poi.category === "food" ? "success" : "info"}
                              className="shadow-xs"
                            >
                              {poi.category === "food" ? "🍽️ 美食" : "📍 景點"} · {poi.area}
                            </Badge>
                            {isDayHighlight && activeSlot && (
                              <Badge variant="default" className="shadow-xs">
                                Day {activeSlot.day} 重點
                              </Badge>
                            )}
                          </div>
                          <div className="absolute top-2.5 right-2.5">
                            <Badge
                              variant={
                                poi.crowdLevel === "high"
                                  ? "danger"
                                  : poi.crowdLevel === "moderate"
                                    ? "warning"
                                    : "success"
                              }
                              className="shadow-xs"
                            >
                              {poi.crowdLevel === "high"
                                ? "人潮多"
                                : poi.crowdLevel === "moderate"
                                  ? "人潮適中"
                                  : "舒適不擠"}
                            </Badge>
                          </div>
                        </div>

                        <div className="space-y-2.5 p-4">
                          <div>
                            <h4 className="text-base font-semibold text-slate-900">
                              {poi.name}
                            </h4>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              營業：{poi.openingHours}
                            </p>
                          </div>

                          <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {poi.description}
                          </p>

                          {/* Local vs Tourist Ratio Bar */}
                          <div>
                            <div className="mb-1 flex justify-between text-[11px] font-medium">
                              <span className="text-emerald-700">
                                在地人 {poi.localRatioPercent}%
                              </span>
                              <span className="text-muted-foreground">
                                觀光客 {100 - poi.localRatioPercent}%
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${poi.localRatioPercent}%` }}
                              />
                            </div>
                          </div>

                          <div className="text-xs">
                            <span className="font-semibold text-slate-900">必點／必看：</span>
                            <span className="text-slate-700">{poi.mustTry.join("、")}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-border bg-slate-50/60 px-3.5 py-2.5 text-xs">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                            `${poi.area} ${poi.name}`
                          )}&travelmode=transit`}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-95"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          一鍵導航
                        </a>
                        <span className="inline-flex min-h-[34px] items-center gap-1 font-semibold text-sky-700">
                          {isSelected ? "收合圖文" : "圖文詳情"}
                          {isSelected ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          );
        })()}

        {/* Centered Illustrated POI Detail Drawer */}
        {(() => {
          const activePoi = report.localPoi.data.items.find(
            (p) => p.id === selectedPoiId
          );
          if (!activePoi) return null;
          return (
            <div ref={poiDetailRef} className="mx-auto max-w-5xl scroll-mt-20">
              <Card className="overflow-hidden border-sky-300 bg-white shadow-lg">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Large Feature Photo */}
                  <div className="relative min-h-[240px] bg-slate-100 lg:col-span-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activePoi.imageUrl}
                      alt={activePoi.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute bottom-2.5 left-2.5 rounded-md bg-slate-900/75 px-2.5 py-1 text-[10px] text-white backdrop-blur-xs">
                      實景參考圖 · Wikimedia Commons
                    </div>
                  </div>

                  {/* Editorial Detail Content */}
                  <div className="flex flex-col justify-between p-5 lg:col-span-7">
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant={activePoi.category === "food" ? "success" : "info"}>
                              {activePoi.category === "food" ? "🍽️ 美食推薦" : "📍 精選景點"} ·{" "}
                              {activePoi.area}
                            </Badge>
                            <Badge variant="outline">
                              在地人比例 {activePoi.localRatioPercent}%
                            </Badge>
                          </div>
                          <h4 className="mt-2 text-xl font-bold text-slate-900">
                            {activePoi.name}
                          </h4>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedPoiId(null)}
                          aria-label="關閉圖文詳情"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <p className="text-sm leading-relaxed text-slate-700">
                        {activePoi.description}
                      </p>

                      <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                        <div className="rounded-lg border border-border bg-slate-50 p-3">
                          <div className="font-bold text-slate-900">🚇 交通方式</div>
                          <p className="mt-1 text-slate-700">{activePoi.accessInfo}</p>
                        </div>
                        <div className="rounded-lg border border-border bg-slate-50 p-3">
                          <div className="font-bold text-slate-900">⏰ 最佳造訪時段</div>
                          <p className="mt-1 text-slate-700">{activePoi.bestVisitTime}</p>
                        </div>
                      </div>

                      <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
                        <span className="font-bold">💡 行家實戰筆記：</span>
                        {activePoi.insiderTip}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-semibold text-slate-900">必點／必看：</span>
                        {activePoi.mustTry.map((m) => (
                          <Badge key={m} variant="secondary">
                            {m}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5 text-xs">
                      <div>
                        <span className="text-muted-foreground">預估消費：</span>
                        <span className="font-bold text-slate-900">
                          約 NT${activePoi.estimatedCostTwd ?? 300} / 人
                        </span>
                        {report.input.passengers > 1 && (
                          <span className="ml-1 text-emerald-700">
                            （{report.input.passengers} 人約 NT$
                            {(
                              (activePoi.estimatedCostTwd ?? 300) * report.input.passengers
                            ).toLocaleString()}
                            ）
                          </span>
                        )}
                      </div>

                      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                            `${activePoi.area} ${activePoi.name}`
                          )}&travelmode=transit`}
                          target="_blank"
                          rel="noreferrer"
                          className="col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-sky-500 active:scale-95 sm:col-span-1"
                        >
                          <Navigation className="h-4 w-4" />
                          Google Maps 立即導航
                        </a>
                        <a
                          href={`https://maps.apple.com/?q=${encodeURIComponent(
                            `${activePoi.area} ${activePoi.name}`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 active:scale-95"
                        >
                          <Map className="h-3.5 w-3.5" />
                          Apple 地圖
                        </a>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                `${activePoi.name} (${activePoi.area})`
                              );
                              setCopiedPlaceId(activePoi.id);
                              setTimeout(() => setCopiedPlaceId(null), 1800);
                            } catch {
                              // ignore
                            }
                          }}
                          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-border bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 active:scale-95"
                        >
                          {copiedPlaceId === activePoi.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedPlaceId === activePoi.id ? "已複製地名" : "複製給司機"}
                        </button>
                        {activePoi.reservationUrl && (
                          <a
                            href={activePoi.reservationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900 transition hover:bg-sky-100 sm:col-span-1"
                          >
                            預約／評價 <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          );
        })()}
      </section>

      {/* Module 4: KOL Picks Wall + Honest Pitfall Radar (誠實豆沙包) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* KOL Picks */}
        <Card>
          <CardHeader className="pb-3">
            <Badge variant="info" className="w-fit">
              <Heart className="h-3.5 w-3.5" />
              KOL 真心推薦精選牆
            </Badge>
            <CardTitle className="mt-1 text-lg">
              近一年社群高好評情報（YouTube / IG / Threads / PTT）
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.socialSentiment.data.kolPicks.map((pick) => (
              <div
                key={pick.title}
                className="rounded-xl border border-border bg-slate-50/70 p-3.5 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{pick.title}</span>
                  <Badge variant="secondary">{pick.platform}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-700">{pick.summary}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>創作者：{pick.creator}</span>
                  <a
                    href={pick.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                  >
                    {pick.isDirectPost ? "查看原始貼文" : "搜尋相關實測貼文"}{" "}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Honest Pitfall Radar */}
        <Card className="border-red-200/90 bg-red-50/30">
          <CardHeader className="pb-3">
            <Badge variant="danger" className="w-fit">
              <ShieldAlert className="h-3.5 w-3.5" />
              誠實豆沙包 · 地雷雷達
            </Badge>
            <CardTitle className="mt-1 text-lg text-red-950">
              網友真實負評彙整與避雷替代方案
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.socialSentiment.data.pitfallRadar.map((pit) => (
              <div
                key={pit.placeName}
                className="space-y-2 rounded-xl border border-red-200 bg-white p-3.5 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-bold text-slate-900">
                    <MapPin className="h-4 w-4 text-red-600" />
                    {pit.placeName}
                  </span>
                  <Badge variant={pit.severity === "high" ? "danger" : "warning"}>
                    {pit.complaintFrequency}
                  </Badge>
                </div>
                <p className="text-xs text-slate-700">
                  <span className="font-semibold text-red-700">真實雷點：</span>
                  {pit.honestSummary}
                </p>
                <p className="rounded-lg bg-emerald-50 p-2 text-xs text-emerald-950">
                  <span className="font-semibold">✅ 避雷解法：</span>
                  {pit.workaround}
                </p>
                <div className="flex justify-end pt-0.5 text-[11px]">
                  <a
                    href={pit.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-red-700 hover:underline"
                  >
                    {pit.isDirectPost ? "查看原始負評" : "查看 Threads / PTT / Dcard 討論"}{" "}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Provenance & Sources Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
        <span>
          資料檢索時間：{new Date(report.generatedAt).toLocaleString("zh-TW")}
          （營業時間、票價與祭典管制請出發前再次確認官方公告）
        </span>
        <div className="flex flex-wrap gap-3">
          {allSources.slice(0, 6).map((src, i) => (
            <a
              key={`${src.provider}-${i}`}
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sky-700 hover:underline"
            >
              {src.provider} <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      </footer>
        </>
      )}
    </div>
  );
}
