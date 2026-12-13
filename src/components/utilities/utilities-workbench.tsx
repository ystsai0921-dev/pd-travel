"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Calculator,
  CheckCircle2,
  CloudRain,
  Plus,
  RefreshCw,
  RotateCcw,
  Snowflake,
  Sun,
  Trash2,
  Wind,
} from "lucide-react";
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

interface PackingItem {
  id: string;
  label: string;
  category: "證件財物" | "衣物穿搭" | "電子產品" | "活動專屬";
  checked: boolean;
}

interface RatesPayload {
  mode: string;
  rates: Record<string, number>;
  retrievedAt: string;
}

interface CurrencyMeta {
  code: string;
  nameZh: string;
  symbol: string;
  taxRefundRate: number; // 0 = no standard tourist VAT refund preset
  taxMinThreshold: number;
  taxRuleNote: string;
}

const CURRENCIES: CurrencyMeta[] = [
  {
    code: "JPY",
    nameZh: "日圓",
    symbol: "¥",
    taxRefundRate: 0.1,
    taxMinThreshold: 5000,
    taxRuleNote: "日本：單日同店未稅滿 ¥5,000 免稅 10%（部分百貨收約 1.5% 手續費）",
  },
  {
    code: "KRW",
    nameZh: "韓元",
    symbol: "₩",
    taxRefundRate: 0.07,
    taxMinThreshold: 15000,
    taxRuleNote: "韓國：單筆滿 ₩15,000 可退稅約 6%–8%（多數門市可現場立即退稅）",
  },
  {
    code: "THB",
    nameZh: "泰銖",
    symbol: "฿",
    taxRefundRate: 0.06,
    taxMinThreshold: 2000,
    taxRuleNote: "泰國：同店單日滿 ฿2,000 可辦理 VAT Refund，實際退稅約 5%–6%",
  },
  {
    code: "EUR",
    nameZh: "歐元",
    symbol: "€",
    taxRefundRate: 0.12,
    taxMinThreshold: 100,
    taxRuleNote: "歐洲（以法國為例）：單筆滿 €100.01 可退稅約 10%–12%",
  },
  {
    code: "USD",
    nameZh: "美元",
    symbol: "$",
    taxRefundRate: 0,
    taxMinThreshold: 0,
    taxRuleNote: "美國大多數州無旅客退稅制度（免稅州除外）",
  },
  {
    code: "HKD",
    nameZh: "港幣",
    symbol: "HK$",
    taxRefundRate: 0,
    taxMinThreshold: 0,
    taxRuleNote: "香港為免稅港，商品本身已免消費稅",
  },
  {
    code: "SGD",
    nameZh: "新幣",
    symbol: "S$",
    taxRefundRate: 0.075,
    taxMinThreshold: 100,
    taxRuleNote: "新加坡：單筆滿 S$100 可申請 eTRS 退稅約 7%–7.5%",
  },
];

const WEATHER_OPTIONS = [
  { id: "warm", label: "溫暖 / 夏季", icon: Sun },
  { id: "mild", label: "微涼 / 春秋", icon: Wind },
  { id: "cold", label: "寒冷 / 下雪", icon: Snowflake },
  { id: "rainy", label: "多雨季節", icon: CloudRain },
] as const;

const ACTIVITY_OPTIONS = [
  "城市逛街",
  "海邊戲水",
  "登山健行",
  "正式餐廳",
  "親子同行",
] as const;

const STORAGE_PACKING_KEY = "pd_travel_packing_v1";
const STORAGE_RATES_KEY = "pd_travel_rates_v1";

function buildSmartPackingList(
  days: number,
  weather: string,
  activities: string[]
): PackingItem[] {
  const clothesCount = Math.min(8, Math.max(2, days));
  const items: Omit<PackingItem, "checked">[] = [
    { id: "doc-passport", label: "護照（確認效期 6 個月以上）與簽證／VJW 截圖", category: "證件財物" },
    { id: "doc-cards", label: "海外高回饋信用卡 2 張 + 少量當地現金", category: "證件財物" },
    { id: "doc-ins", label: "旅平險／不便險電子保單與緊急聯絡電話", category: "證件財物" },
    { id: "elec-sim", label: "eSIM / 漫遊設定 + 萬國轉接頭", category: "電子產品" },
    { id: "elec-power", label: "行動電源（務必隨身登機，不可托運）+ 充電線", category: "電子產品" },
    { id: "cloth-base", label: `換洗上衣與貼身衣物 ${clothesCount} 套`, category: "衣物穿搭" },
    { id: "cloth-shoes", label: "好走的步行鞋（日走 15,000 步必備）", category: "衣物穿搭" },
  ];

  if (weather === "cold") {
    items.push(
      { id: "w-coat", label: "防風保暖羽絨外套 + 發熱衣 2 件", category: "衣物穿搭" },
      { id: "w-warm", label: "圍巾、毛帽、手套與暖暖包", category: "衣物穿搭" }
    );
  } else if (weather === "mild") {
    items.push({ id: "w-layer", label: "洋蔥式薄外套／防風針織衫（早晚溫差大）", category: "衣物穿搭" });
  } else if (weather === "warm") {
    items.push({ id: "w-sun", label: "防曬乳、太陽眼鏡、遮陽帽", category: "衣物穿搭" });
  }

  if (weather === "rainy") {
    items.push({ id: "w-rain", label: "輕量摺疊傘 + 防水鞋套／防潑水外套", category: "衣物穿搭" });
  }

  if (activities.includes("海邊戲水")) {
    items.push(
      { id: "act-swim", label: "泳衣、快乾毛巾、夾腳拖與手機防水袋", category: "活動專屬" }
    );
  }
  if (activities.includes("登山健行")) {
    items.push(
      { id: "act-hike", label: "抓地力健行鞋、排汗衣、水壺與簡易急救包", category: "活動專屬" }
    );
  }
  if (activities.includes("城市逛街")) {
    items.push(
      { id: "act-shop", label: "輕量摺疊購物袋（各國環保袋收費必備）+ 休足時間", category: "活動專屬" }
    );
  }
  if (activities.includes("正式餐廳")) {
    items.push({ id: "act-formal", label: "Smart Casual 正式服裝與包鞋", category: "活動專屬" });
  }
  if (activities.includes("親子同行")) {
    items.push({ id: "act-kids", label: "兒童常備退燒藥、濕紙巾、小點心與安撫小物", category: "活動專屬" });
  }

  return items.map((i) => ({ ...i, checked: false }));
}

export function UtilitiesWorkbench({
  initialRates,
}: {
  initialRates: RatesPayload;
}) {
  // === 1. FX & Tax Refund Calculator ===
  const [ratesData, setRatesData] = useState<RatesPayload>(initialRates);
  const [refreshingRates, setRefreshingRates] = useState(false);
  const [currencyCode, setCurrencyCode] = useState("JPY");
  const [foreignAmount, setForeignAmount] = useState("15000");
  const [applyTaxRefund, setApplyTaxRefund] = useState(true);

  useEffect(() => {
    try {
      const cached = localStorage.getItem(STORAGE_RATES_KEY);
      if (cached && !navigator.onLine) {
        setRatesData(JSON.parse(cached) as RatesPayload);
      } else {
        localStorage.setItem(STORAGE_RATES_KEY, JSON.stringify(initialRates));
      }
    } catch {
      // ignore storage errors
    }
  }, [initialRates]);

  async function refreshLiveRates() {
    setRefreshingRates(true);
    try {
      const res = await fetch("/api/utilities/rates");
      const json = await res.json();
      if (json.ok && json.rates) {
        const next: RatesPayload = {
          mode: json.mode,
          rates: json.rates,
          retrievedAt: json.retrievedAt,
        };
        setRatesData(next);
        localStorage.setItem(STORAGE_RATES_KEY, JSON.stringify(next));
      }
    } catch {
      // Keep cached rates when offline
    } finally {
      setRefreshingRates(false);
    }
  }

  const activeCurrency =
    CURRENCIES.find((c) => c.code === currencyCode) ?? CURRENCIES[0];
  const rateFromTwd = ratesData.rates[currencyCode] ?? 1;
  const numericForeign = Math.max(0, Number(foreignAmount) || 0);
  const twdBeforeTax = rateFromTwd > 0 ? numericForeign / rateFromTwd : 0;
  const qualifiesForTaxRefund =
    activeCurrency.taxRefundRate > 0 &&
    numericForeign >= activeCurrency.taxMinThreshold;
  const taxRefundForeign =
    applyTaxRefund && qualifiesForTaxRefund
      ? numericForeign * activeCurrency.taxRefundRate
      : 0;
  const taxRefundTwd = rateFromTwd > 0 ? taxRefundForeign / rateFromTwd : 0;
  const netTwd = Math.max(0, twdBeforeTax - taxRefundTwd);

  // === 2. Smart Packing List ===
  const [tripDays, setTripDays] = useState(5);
  const [weather, setWeather] = useState<string>("mild");
  const [activities, setActivities] = useState<string[]>(["城市逛街"]);
  const [packingItems, setPackingItems] = useState<PackingItem[]>(() =>
    buildSmartPackingList(5, "mild", ["城市逛街"])
  );
  const [customItemText, setCustomItemText] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PACKING_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PackingItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPackingItems(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PACKING_KEY, JSON.stringify(packingItems));
    } catch {
      // ignore
    }
  }, [packingItems]);

  function regeneratePackingList(
    nextDays = tripDays,
    nextWeather = weather,
    nextActivities = activities
  ) {
    setPackingItems(buildSmartPackingList(nextDays, nextWeather, nextActivities));
  }

  function toggleActivity(act: string) {
    const next = activities.includes(act)
      ? activities.filter((a) => a !== act)
      : [...activities, act];
    setActivities(next);
    regeneratePackingList(tripDays, weather, next);
  }

  function addCustomItem() {
    const trimmed = customItemText.trim();
    if (!trimmed) return;
    setPackingItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: trimmed,
        category: "活動專屬",
        checked: false,
      },
    ]);
    setCustomItemText("");
  }

  const completedCount = useMemo(
    () => packingItems.filter((i) => i.checked).length,
    [packingItems]
  );
  const progressPct =
    packingItems.length > 0
      ? Math.round((completedCount / packingItems.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="info">Phase 4 · 離線加值工具箱（PWA 支援）</Badge>
        <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
          <Briefcase className="h-6 w-6 text-sky-600" />
          旅遊隨身工具箱：即時匯率退稅 & 智慧打包清單
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          所有資料皆自動快取於瀏覽器（localStorage + Service Worker），出國搭機或沒網路時也能順暢查匯率、算退稅、勾選打包進度。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live / Offline FX & Tax Refund Calculator */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="success">支援離線快取</Badge>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void refreshLiveRates()}
                disabled={refreshingRates}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshingRates ? "animate-spin" : ""}`}
                />
                更新匯率
              </Button>
            </div>
            <CardTitle className="mt-1 flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-emerald-600" />
              即時匯率與退稅計算機
            </CardTitle>
            <CardDescription className="text-xs">
              匯率時間：{new Date(ratesData.retrievedAt).toLocaleString("zh-TW")}（
              {ratesData.mode === "live" ? "即時匯率" : "離線快取"}）
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {CURRENCIES.map((cur) => (
                <button
                  key={cur.code}
                  type="button"
                  onClick={() => setCurrencyCode(cur.code)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    currencyCode === cur.code
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-border bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {cur.code} {cur.nameZh}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                輸入外幣金額（{activeCurrency.nameZh} {activeCurrency.symbol}）
              </label>
              <Input
                type="number"
                min={0}
                value={foreignAmount}
                onChange={(e) => setForeignAmount(e.target.value)}
                className="text-lg font-bold"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                目前參考匯率：1 TWD ≈ {rateFromTwd.toFixed(4)} {currencyCode}（1 {currencyCode} ≈{" "}
                {(1 / rateFromTwd).toFixed(3)} TWD）
              </p>
            </div>

            {activeCurrency.taxRefundRate > 0 && (
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border bg-slate-50 p-3 text-xs">
                <span className="font-medium text-slate-800">
                  套用旅客退稅試算（約 {Math.round(activeCurrency.taxRefundRate * 100)}%）
                </span>
                <input
                  type="checkbox"
                  checked={applyTaxRefund}
                  onChange={(e) => setApplyTaxRefund(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
              </label>
            )}

            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>原價折合台幣</span>
                <span className="font-semibold text-slate-900">
                  NT$ {Math.round(twdBeforeTax).toLocaleString()}
                </span>
              </div>
              {applyTaxRefund && activeCurrency.taxRefundRate > 0 && (
                <div className="flex items-center justify-between text-xs text-emerald-800">
                  <span>
                    預估退稅額
                    {!qualifiesForTaxRefund &&
                      `（未達門檻 ${activeCurrency.symbol}${activeCurrency.taxMinThreshold.toLocaleString()}）`}
                  </span>
                  <span className="font-semibold">
                    - NT$ {Math.round(taxRefundTwd).toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-emerald-200 pt-2">
                <span className="text-sm font-bold text-emerald-950">退稅後實付約</span>
                <span className="text-2xl font-extrabold text-emerald-700">
                  NT$ {Math.round(netTwd).toLocaleString()}
                </span>
              </div>
            </div>

            <p className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-muted-foreground">
              💡 {activeCurrency.taxRuleNote}
            </p>
          </CardContent>
        </Card>

        {/* Right: Smart Packing List */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="info">自動依天氣與行程生成</Badge>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => regeneratePackingList()}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重設清單
              </Button>
            </div>
            <CardTitle className="mt-1 flex items-center gap-2 text-lg">
              <CheckCircle2 className="h-5 w-5 text-sky-600" />
              智慧打包清單（已完成 {completedCount} / {packingItems.length} 項 · {progressPct}%）
            </CardTitle>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-sky-600 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Generator Controls */}
            <div className="space-y-3 rounded-xl border border-border bg-slate-50/70 p-3.5 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  天數：
                  <Input
                    type="number"
                    min={1}
                    max={14}
                    value={tripDays}
                    onChange={(e) => {
                      const d = Math.max(1, Math.min(14, Number(e.target.value) || 1));
                      setTripDays(d);
                      regeneratePackingList(d, weather, activities);
                    }}
                    className="h-7 w-14 bg-white text-center"
                  />
                  天
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {WEATHER_OPTIONS.map((w) => {
                    const Icon = w.icon;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          setWeather(w.id);
                          regeneratePackingList(tripDays, w.id, activities);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-medium transition ${
                          weather === w.id
                            ? "border-sky-600 bg-sky-600 text-white"
                            : "border-border bg-white text-slate-700 hover:bg-sky-50"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-slate-700">行程活動：</span>
                {ACTIVITY_OPTIONS.map((act) => {
                  const active = activities.includes(act);
                  return (
                    <button
                      key={act}
                      type="button"
                      onClick={() => toggleActivity(act)}
                      className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-medium transition ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-border bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {act}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Checklist Items */}
            <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
              {packingItems.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                    item.checked
                      ? "border-emerald-200 bg-emerald-50/60 text-muted-foreground line-through"
                      : "border-border bg-white text-slate-900"
                  }`}
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() =>
                        setPackingItems((prev) =>
                          prev.map((x) =>
                            x.id === item.id ? { ...x, checked: !x.checked } : x
                          )
                        )
                      }
                      className="h-4 w-4 accent-sky-600"
                    />
                    <span>{item.label}</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary" className="text-[10px] no-underline">
                      {item.category}
                    </Badge>
                    <button
                      type="button"
                      onClick={() =>
                        setPackingItems((prev) => prev.filter((x) => x.id !== item.id))
                      }
                      aria-label="刪除此項目"
                      className="cursor-pointer p-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Custom Item */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addCustomItem();
              }}
              className="flex gap-2"
            >
              <Input
                value={customItemText}
                onChange={(e) => setCustomItemText(e.target.value)}
                placeholder="新增自訂必帶物品（如：隱形眼鏡、日幣零錢包）..."
              />
              <Button type="submit" variant="outline">
                <Plus className="h-4 w-4" />
                新增
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
