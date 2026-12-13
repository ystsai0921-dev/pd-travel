"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  PlaneTakeoff,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
  Trash2,
  Users,
} from "lucide-react";
import type { ExtendedFlightDealAnalysis } from "@/lib/mcp/mocks/flightTransit";
import type { McpToolResponse, RouteLeg, SelectedFlightPlan } from "@/lib/mcp/types";
import {
  loadSelectedFlight,
  saveSelectedFlight,
} from "@/lib/trip/selected-flight";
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
import { AirportCombobox } from "@/components/deals/airport-combobox";

interface DealsExplorerProps {
  initialResponse: McpToolResponse<ExtendedFlightDealAnalysis>;
}

const QUICK_PREFERENCES = [
  "直飛優先",
  "不考慮廉航",
  "不搭紅眼",
  "需含托運行李",
  "預算 12000 內",
];

const POPULAR_ROUTES: { label: string; legs: RouteLeg[] }[] = [
  {
    label: "台北 → 札幌進 / 大阪出（開口）",
    legs: [
      { from: "TPE", to: "CTS", date: "2027-07-15" },
      { from: "KIX", to: "TPE", date: "2027-07-27" },
    ],
  },
  {
    label: "台北 ↔ 東京（往返）",
    legs: [
      { from: "TPE", to: "TYO", date: "2027-07-15" },
      { from: "TYO", to: "TPE", date: "2027-07-20" },
    ],
  },
  {
    label: "台北 → 東京進 / 大阪出（開口）",
    legs: [
      { from: "TPE", to: "TYO", date: "2027-07-15" },
      { from: "KIX", to: "TPE", date: "2027-07-22" },
    ],
  },
  {
    label: "台北 ↔ 首爾（往返）",
    legs: [
      { from: "TPE", to: "ICN", date: "2027-07-15" },
      { from: "ICN", to: "TPE", date: "2027-07-19" },
    ],
  },
];

export function DealsExplorer({ initialResponse }: DealsExplorerProps) {
  const router = useRouter();
  const [legs, setLegs] = useState<RouteLeg[]>(initialResponse.data.query.legs);
  const [passengers, setPassengers] = useState<number>(
    initialResponse.data.query.passengers || 1
  );
  const [flexibleDays, setFlexibleDays] = useState<number>(
    initialResponse.data.query.flexibleDays ?? 3
  );
  const [preferences, setPreferences] = useState<string>(
    initialResponse.data.query.preferences ?? ""
  );
  const [response, setResponse] =
    useState<McpToolResponse<ExtendedFlightDealAnalysis>>(initialResponse);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 鎖定使用者於 Google Flights 等比價網決定好的真實航班，帶回首頁連動行程
  const [flightForm, setFlightForm] = useState<SelectedFlightPlan>({
    airline: "長榮航空 EVA Air",
    outboundFlightNo: "BR116",
    outboundDepartTime: "10:10",
    outboundArriveTime: "15:00",
    returnFlightNo: "BR131",
    returnDepartTime: "13:10",
    returnArriveTime: "15:05",
    totalPriceTwd: 76877,
  });
  const [lockedSaved, setLockedSaved] = useState(false);

  useEffect(() => {
    const existing = loadSelectedFlight();
    if (existing) {
      setFlightForm(existing);
    }
  }, []);

  function handleLockFlightAndGoHome() {
    saveSelectedFlight(flightForm);
    setLockedSaved(true);
    router.push("/?fromFlight=1");
  }

  async function runSearch(
    override?: Partial<{
      legs: RouteLeg[];
      passengers: number;
      flexibleDays: number;
      preferences: string;
    }>
  ) {
    setLoading(true);
    setError(null);
    const payload = {
      legs: override?.legs ?? legs,
      passengers: override?.passengers ?? passengers,
      flexibleDays: override?.flexibleDays ?? flexibleDays,
      preferences: override?.preferences ?? preferences,
    };

    try {
      const res = await fetch("/api/deals/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error ?? "查詢失敗，請稍後再試");
      } else {
        setResponse(json.result);
      }
    } catch {
      setError("連線發生問題，請稍後再試");
    } finally {
      setLoading(false);
    }
  }

  function updateLeg(index: number, field: keyof RouteLeg, value: string) {
    setLegs((prev) =>
      prev.map((leg, i) => (i === index ? { ...leg, [field]: value } : leg))
    );
  }

  function addLeg() {
    if (legs.length >= 5) return;
    const last = legs[legs.length - 1];
    setLegs((prev) => [
      ...prev,
      { from: last?.to || "KIX", to: "TPE", date: last?.date || "2026-05-18" },
    ]);
  }

  function removeLeg(index: number) {
    if (legs.length <= 1) return;
    setLegs((prev) => prev.filter((_, i) => i !== index));
  }

  function toggleQuickPref(chip: string) {
    const active = preferences.includes(chip);
    const next = active
      ? preferences.replace(chip, "").replace(/\s+/g, " ").trim()
      : `${preferences} ${chip}`.trim();
    setPreferences(next);
    void runSearch({ preferences: next });
  }

  const {
    options,
    groundTransit,
    aiMoneySavingStrategy,
    cheapestDateSuggestion,
    flexibleCalendar,
    appliedConstraints,
    totalPriceNote,
    compareLinks,
    isOpenJaw,
    openJawSummary,
    domesticTransfer,
  } = response.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge variant="info">主軸一 · Smart Transit & Deal Finder</Badge>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <PlaneTakeoff className="h-6 w-6 text-sky-600" />
            便宜機票 / 車票比價與 AI 省錢攻略
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            支援 AB 往返與多點行程（A-B-C-A），自動分析 ±3 天彈性低價、轉機組合、信用卡回饋與當地交通票券。
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card px-3 py-2 text-right text-xs text-muted-foreground">
          <div>資料檢索：{new Date(response.retrievedAt).toLocaleString("zh-TW")}</div>
          <div>
            來源模式：<span className="font-semibold uppercase">{response.mode}</span>
          </div>
        </div>
      </div>

      {/* Search Form Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">航段與日期設定</CardTitle>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_ROUTES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setLegs(preset.legs);
                    void runSearch({ legs: preset.legs });
                  }}
                  className="cursor-pointer rounded-full border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground transition hover:border-sky-300 hover:bg-sky-50"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2.5">
            {legs.map((leg, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-xl border border-border/80 bg-slate-50/70 p-3 sm:grid-cols-12"
              >
                <div className="flex items-center text-xs font-semibold text-muted-foreground sm:col-span-1">
                  第 {idx + 1} 段
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] text-muted-foreground">
                    出發地（可輸入代碼或中文）
                  </label>
                  <AirportCombobox
                    value={leg.from}
                    onChange={(code) => updateLeg(idx, "from", code)}
                    placeholder="TPE 或 台北"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] text-muted-foreground">
                    目的地（可輸入代碼或中文）
                  </label>
                  <AirportCombobox
                    value={leg.to}
                    onChange={(code) => updateLeg(idx, "to", code)}
                    placeholder="TYO 或 東京"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] text-muted-foreground">
                    出發日期
                  </label>
                  <Input
                    type="date"
                    value={leg.date}
                    onChange={(e) => updateLeg(idx, "date", e.target.value)}
                  />
                </div>
                <div className="flex items-end justify-end sm:col-span-1">
                  {legs.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeLeg(idx)}
                      aria-label="刪除此航段"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addLeg}
                disabled={legs.length >= 5}
              >
                <Plus className="h-4 w-4" />
                新增停留點（多點行程）
              </Button>

              <label className="inline-flex items-center gap-1.5 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>人數</span>
                <Input
                  type="number"
                  min={1}
                  max={9}
                  value={passengers}
                  onChange={(e) => setPassengers(Math.max(1, Number(e.target.value) || 1))}
                  className="h-8 w-16 text-center"
                />
              </label>

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={flexibleDays > 0}
                  onChange={(e) => setFlexibleDays(e.target.checked ? 3 : 0)}
                  className="h-4 w-4 accent-sky-600"
                />
                <span>彈性日期（±3 天比價）</span>
              </label>
            </div>

            <Button type="button" onClick={() => void runSearch()} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              搜尋最佳價格與攻略
            </Button>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
        </CardContent>
      </Card>

      {/* Open-Jaw Detection Notice */}
      {isOpenJaw && openJawSummary && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-950">
          <span className="font-bold">✈️ 智慧識別「不同點進出（Open-Jaw）」：</span>
          {openJawSummary}
        </div>
      )}

      {/* Real-Time Multi-Platform Live Price Comparison Launcher */}
      {compareLinks && compareLinks.length > 0 && (
        <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50/70 via-white to-sky-50/70">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base text-slate-900">
                ⚡ 四大比價平台一鍵即時查價（已自動帶入您的航段、日期與人數）
              </CardTitle>
              <Badge variant={response.mode === "live" ? "success" : "info"}>
                {response.mode === "live"
                  ? "Amadeus LIVE 即時票價已啟用"
                  : "模擬試算 + 四大比價網即時直連"}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              {response.mode === "live"
                ? "下方航班列表已直接串接 Amadeus GDS 即時報價，也可同步比對四大平台最新促銷價。"
                : "下方為智慧試算與省錢攻略；點選任一平台按鈕立即查看真實即時票價（於 .env.local 填入免費 Amadeus Key 後即可升級站內即時報價）。"}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {compareLinks.map((link) => (
              <a
                key={link.provider}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-2xs transition hover:border-sky-400 hover:bg-sky-50/60"
              >
                <div>
                  <div>{link.provider}</div>
                  <div className="text-[11px] font-normal text-muted-foreground">
                    {link.badge}
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-sky-600" />
              </a>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Lock Chosen Flight -> Sync back to Itinerary Day 1 & Last Day */}
      <Card className="border-emerald-300 bg-emerald-50/50">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base text-emerald-950">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              在 Google Flights 決定好航班了？填入時間與總價，一鍵帶入行程連動！
            </CardTitle>
            <Badge variant="success">自動重算 Day 1 落地與最後一天去機場時間</Badge>
          </div>
          <CardDescription className="text-xs text-emerald-900/80">
            填寫您選定的航空公司與去回時間，系統會自動依真實落地時間排 Day 1（避免排到已打烊景點），並依回程起飛時間倒推最晚退房出發時間。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                航空公司
              </label>
              <Input
                value={flightForm.airline}
                onChange={(e) =>
                  setFlightForm((f) => ({ ...f, airline: e.target.value }))
                }
                placeholder="例：長榮航空 EVA Air"
                className="bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                去程起飛
              </label>
              <Input
                type="time"
                value={flightForm.outboundDepartTime}
                onChange={(e) =>
                  setFlightForm((f) => ({ ...f, outboundDepartTime: e.target.value }))
                }
                className="bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                去程落地（連動 Day 1）
              </label>
              <Input
                type="time"
                value={flightForm.outboundArriveTime}
                onChange={(e) =>
                  setFlightForm((f) => ({ ...f, outboundArriveTime: e.target.value }))
                }
                className="bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                回程起飛（連動返程日）
              </label>
              <Input
                type="time"
                value={flightForm.returnDepartTime}
                onChange={(e) =>
                  setFlightForm((f) => ({ ...f, returnDepartTime: e.target.value }))
                }
                className="bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                總價（NT$）
              </label>
              <Input
                type="number"
                value={flightForm.totalPriceTwd ?? ""}
                onChange={(e) =>
                  setFlightForm((f) => ({
                    ...f,
                    totalPriceTwd: Number(e.target.value) || undefined,
                  }))
                }
                placeholder="76877"
                className="bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-muted-foreground">
              {lockedSaved
                ? "已鎖定航班，正在帶您返回行程主頁自動重排..."
                : "鎖定後將儲存於瀏覽器，隨時可回首頁一鍵生成或修改。"}
            </span>
            <Button
              type="button"
              onClick={handleLockFlightAndGoHome}
              className="bg-emerald-600 text-white hover:bg-emerald-500"
            >
              鎖定此航班並帶入行程重排
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Post-Result Constraint & Preference Fine-Tuning */}
      <Card className="border-slate-200 bg-slate-50/70">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <SlidersHorizontal className="h-4 w-4 text-sky-600" />
              依個人限制與偏好即時調整結果
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PREFERENCES.map((chip) => {
                const active = preferences.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleQuickPref(chip)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "border-sky-600 bg-sky-600 text-white"
                        : "border-border bg-white text-slate-700 hover:border-sky-300"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex w-full gap-2 sm:w-auto">
            <Input
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              placeholder="自訂條件（如：不搭紅眼 預算 11000）"
              className="bg-white sm:w-64"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => void runSearch()}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              重新套用
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Flexible Date Price Matrix */}
      {flexibleCalendar.length > 1 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Calendar className="h-4 w-4 text-sky-600" />
                彈性日期最低價趨勢（±3 天）
              </CardTitle>
              <span className="text-xs font-medium text-emerald-700">
                {cheapestDateSuggestion}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
              {flexibleCalendar.map((point) => (
                <button
                  key={point.date}
                  type="button"
                  onClick={() => {
                    const updated = legs.map((l, idx) =>
                      idx === 0 ? { ...l, date: point.date } : l
                    );
                    setLegs(updated);
                    void runSearch({ legs: updated });
                  }}
                  className={`cursor-pointer rounded-lg border p-2.5 text-center transition ${
                    point.isBest
                      ? "border-emerald-400 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300"
                      : point.offsetDays === 0
                        ? "border-sky-400 bg-sky-50 text-sky-950"
                        : "border-border bg-card hover:border-sky-300"
                  }`}
                >
                  <div className="text-[11px] text-muted-foreground">{point.date.slice(5)}</div>
                  <div className="mt-1 text-sm font-bold">
                    NT${point.lowestPriceTwd.toLocaleString()}
                  </div>
                  {point.isBest && (
                    <div className="mt-0.5 text-[10px] font-semibold text-emerald-700">
                      區間最低
                    </div>
                  )}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Money Saving Strategy */}
      <Card className="border-sky-200 bg-sky-50/50">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base text-sky-950">
              <Sparkles className="h-4 w-4 text-sky-600" />
              AI 省錢購買攻略
            </CardTitle>
            {appliedConstraints.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {appliedConstraints.map((c) => (
                  <Badge key={c} variant="info">
                    {c}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <CardDescription>{totalPriceNote}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
          <div className="rounded-lg bg-white p-3.5 shadow-2xs">
            <div className="font-semibold text-slate-900">📅 哪天買最便宜</div>
            <p className="mt-1 text-muted-foreground">{aiMoneySavingStrategy.bestBuyWindow}</p>
          </div>
          <div className="rounded-lg bg-white p-3.5 shadow-2xs">
            <div className="font-semibold text-slate-900">🛒 建議訂票平台</div>
            <p className="mt-1 text-muted-foreground">
              {aiMoneySavingStrategy.recommendedPlatform}
            </p>
          </div>
          <div className="rounded-lg bg-white p-3.5 shadow-2xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-900">
              <CreditCard className="h-4 w-4 text-sky-600" />
              信用卡回饋攻略
            </div>
            <p className="mt-1 text-muted-foreground">{aiMoneySavingStrategy.creditCardTip}</p>
          </div>
          <div className="rounded-lg bg-white p-3.5 shadow-2xs">
            <div className="font-semibold text-slate-900">💡 路線／優惠碼訣竅</div>
            <p className="mt-1 text-muted-foreground">{aiMoneySavingStrategy.promoHint}</p>
          </div>
        </CardContent>
      </Card>

      {/* Flight Options */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {options.map((opt) => (
          <Card key={opt.id} className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">{opt.airline}</CardTitle>
                <Badge variant="success">
                  比均價省 {Math.abs(opt.priceDiffFromAvgPercent)}%
                </Badge>
              </div>
              <CardDescription>
                {opt.routeSummary} · {opt.isDirect ? "直飛" : "轉機"} · 約{" "}
                {Math.floor(opt.durationMinutes / 60)} 小時 {opt.durationMinutes % 60} 分
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  NT$ {opt.priceTwd.toLocaleString()}
                </span>
                <span className="text-xs text-muted-foreground">/ 人</span>
                {passengers > 1 && (
                  <span className="text-xs font-semibold text-sky-700">
                    （{passengers} 人總計 NT${(opt.priceTwd * passengers).toLocaleString()}）
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {opt.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                <span>建議管道：{opt.bookingPlatform}</span>
                <a
                  href={opt.bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                >
                  前往查看 <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Domestic Inter-City Transfer Options (for Open-Jaw trips like CTS -> KIX) */}
      {domesticTransfer && (
        <Card className="border-indigo-200/90 bg-indigo-50/30">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="info">國內跨城移動方案 · 獨立銜接</Badge>
              <span className="text-xs text-muted-foreground">
                參考移動日：{domesticTransfer.suggestedDate}（可依行程自由調整）
              </span>
            </div>
            <CardTitle className="mt-1 flex items-center gap-2 text-lg text-slate-900">
              <TrainFront className="h-5 w-5 text-indigo-600" />
              國內段交通選擇：{domesticTransfer.routeLabel}
            </CardTitle>
            <CardDescription className="text-xs">
              國際機票採不同點進出後，中段國內移動可依預算與時間彈性搭配以下方案：
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {domesticTransfer.options.map((item) => (
              <div
                key={item.title}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-sm ${
                  item.recommended
                    ? "border-indigo-300 bg-white ring-1 ring-indigo-100"
                    : "border-border bg-white/90"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <Badge variant={item.recommended ? "success" : "secondary"}>
                      {item.mode}
                      {item.recommended ? " · 推薦" : ""}
                    </Badge>
                    <span className="text-xs font-semibold text-indigo-700">
                      {item.duration}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{item.title}</div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {item.highlights}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-xs">
                  <span className="font-bold text-slate-900">{item.priceTwdRange}</span>
                  <a
                    href={item.bookingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline"
                  >
                    查看班次／票價 <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Ground Transit Passes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <TrainFront className="h-4 w-4 text-sky-600" />
            當地地面交通接駁與周遊券建議
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-sm">
          {groundTransit.map((pass) => (
            <div
              key={pass.name}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3.5"
            >
              <div>
                <div className="font-semibold text-slate-900">{pass.name}</div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {pass.coverage} · {pass.recommendation}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">
                  {pass.priceTwd === 0 ? "免費開卡" : `約 NT$ ${pass.priceTwd}`}
                </Badge>
                <a
                  href={pass.purchaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                >
                  官方連結 <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Provenance Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
        <span>
          資料檢索時間：{new Date(response.retrievedAt).toLocaleString("zh-TW")}（實際票價依訂購當下航空公司公告為準）
        </span>
        <div className="flex flex-wrap gap-3">
          {response.sources.map((src) => (
            <a
              key={src.title}
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sky-700 hover:underline"
            >
              {src.provider} <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
