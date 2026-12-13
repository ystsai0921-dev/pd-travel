import type {
  FlightDealAnalysis,
  FlightOption,
  FlightSearchParams,
  GroundTransitPass,
  McpToolResponse,
} from "../types";
import {
  buildLiveCompareLinks,
  type LiveComparePlatformLink,
} from "../live/flightLinks";

export interface FlexibleDatePoint {
  offsetDays: number;
  date: string;
  lowestPriceTwd: number;
  isBest: boolean;
}

export interface DomesticTransferOption {
  mode: "國內線飛機" | "新幹線／鐵路" | "夜行渡輪／巴士";
  title: string;
  duration: string;
  priceTwdRange: string;
  recommended?: boolean;
  highlights: string;
  bookingUrl: string;
}

export interface DomesticGapPlan {
  fromCode: string;
  toCode: string;
  routeLabel: string;
  suggestedDate: string;
  options: DomesticTransferOption[];
}

export interface ExtendedFlightDealAnalysis extends FlightDealAnalysis {
  flexibleCalendar: FlexibleDatePoint[];
  appliedConstraints: string[];
  totalPriceNote: string;
  compareLinks: LiveComparePlatformLink[];
  isOpenJaw: boolean;
  openJawSummary?: string;
  domesticTransfer?: DomesticGapPlan;
}

const DESTINATION_TRANSIT_MAP: Record<string, GroundTransitPass[]> = {
  TYO: [
    {
      name: "Skyliner 機場特快 + Tokyo Subway 72 小時通票",
      coverage: "成田機場 36 分鐘直達上野 + 東京地鐵全線 72h 無限次",
      priceTwd: 1090,
      recommendation: "比單程購票省 31%，出發前線上預訂 QR Code 免排隊。",
      purchaseUrl: "https://www.keisei.co.jp/keisei/tetudou/skyliner/tc/",
    },
    {
      name: "Suica / PASMO 手機虛擬交通卡（Apple Pay）",
      coverage: "JR、地鐵、公車與超商小額付款通用",
      priceTwd: 0,
      recommendation: "免押金直接於手機儲值，搭配海外高回饋信用卡更划算。",
      purchaseUrl: "https://www.jreast.co.jp/multi/zh-CHT/pass/suica.html",
    },
  ],
  KIX: [
    {
      name: "JR HARUKA 關西機場特快單程優惠票",
      coverage: "關西機場直達天王寺 / 新大阪 / 京都",
      priceTwd: 490,
      recommendation: "外國旅客專屬電子票比現場購票便宜約 40%。",
      purchaseUrl: "https://www.westjr.co.jp/global/tc/ticket/pass/one_way/haruka/",
    },
    {
      name: "關西樂享周遊券 / ICOCA 組合",
      coverage: "大阪、京都、神戶跨城鐵路與熱門景點彈性搭配",
      priceTwd: 880,
      recommendation: "跨京都與大阪移動時 CP 值最高。",
      purchaseUrl: "https://www.westjr.co.jp/global/tc/",
    },
  ],
  ICN: [
    {
      name: "AREX 仁川機場快線直通列車",
      coverage: "仁川機場 43 分鐘直達首爾站（對號座）",
      priceTwd: 245,
      recommendation: "線上早鳥票常有 8 折優惠，比機場巴士不怕塞車。",
      purchaseUrl: "https://www.arex.or.kr/",
    },
    {
      name: "氣候同行卡（Climate Card）5 日券",
      coverage: "首爾市區地鐵與公車無限次搭乘",
      priceTwd: 480,
      recommendation: "每天搭車超過 3 趟就回本，適合市區深度探索。",
      purchaseUrl: "https://english.seoul.go.kr/",
    },
  ],
  BKK: [
    {
      name: "機場快線 ARL + Rabbit Card 儲值組合",
      coverage: "素萬那普機場往返市區 Phaya Thai 轉乘 BTS 空鐵",
      priceTwd: 260,
      recommendation: "尖峰時段避開曼谷塞車首選，30 分鐘進市區。",
      purchaseUrl: "https://www.srtet.co.th/",
    },
  ],
};

function shiftDate(dateStr: string, offsetDays: number): string {
  const base = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) return dateStr;
  base.setUTCDate(base.getUTCDate() + offsetDays);
  return base.toISOString().slice(0, 10);
}

function getBaseRouteFare(destinationCode: string, isMultiCity: boolean): number {
  const code = destinationCode.toUpperCase();
  const baseMap: Record<string, number> = {
    TYO: 11800,
    NRT: 11600,
    HND: 12900,
    KIX: 10900,
    CTS: 13800,
    FUK: 10200,
    OKA: 7900,
    ICN: 8200,
    BKK: 8900,
    SIN: 10500,
    CDG: 26800,
    LHR: 28500,
  };
  const base = baseMap[code] ?? 12500;
  return isMultiCity ? Math.round(base * 1.08) : base;
}

function buildDomesticTransferPlan(
  fromCode: string,
  toCode: string,
  suggestedDate: string,
  passengers = 4
): DomesticGapPlan {
  const from = fromCode.toUpperCase();
  const to = toCode.toUpperCase();
  const googleDomesticUrl =
    buildLiveCompareLinks([{ from, to, date: suggestedDate }], passengers)[0]?.url ??
    "https://www.google.com/travel/flights";
  const googleItmUrl =
    buildLiveCompareLinks([{ from: "CTS", to: "ITM", date: suggestedDate }], passengers)[0]?.url ??
    googleDomesticUrl;
  const googleHkdItmUrl =
    buildLiveCompareLinks([{ from: "HKD", to: "ITM", date: suggestedDate }], passengers)[0]?.url ??
    googleDomesticUrl;

  // 北海道 (CTS / HKD) -> 大阪 (KIX / ITM) 專屬完整方案
  if ((from === "CTS" || from === "HKD") && (to === "KIX" || to === "OSA" || to === "ITM")) {
    return {
      fromCode: from,
      toCode: to,
      routeLabel: "北海道（新千歲 CTS / 函館 HKD）→ 大阪（伊丹 ITM / 關西 KIX）",
      suggestedDate,
      options: [
        {
          mode: "國內線飛機",
          title: "ANA / JAL 外國人優惠票（新千歲 CTS → 大阪伊丹 ITM）",
          duration: "約 2 小時（直飛）",
          priceTwdRange: "NT$ 2,400 – 3,300 / 人",
          recommended: true,
          highlights:
            "含 20–23kg 免費托運行李！伊丹機場 (ITM) 搭利木津巴士到梅田／難波只要 30 分鐘，比飛關西機場進市區更省時。",
          bookingUrl: googleItmUrl,
        },
        {
          mode: "國內線飛機",
          title: "ANA / JAL 順遊函館不走回頭路（函館 HKD → 大阪伊丹 ITM）",
          duration: "約 1 小時 35 分（直飛）",
          priceTwdRange: "NT$ 2,300 – 3,400 / 人",
          recommended: true,
          highlights:
            "內行神路線！從札幌一路南下玩洞爺湖／登別／函館後，直接從函館機場 (HKD) 飛大阪伊丹 (ITM)，省下 3.5 小時折返札幌車程，且含免費托運！",
          bookingUrl: googleHkdItmUrl,
        },
        {
          mode: "國內線飛機",
          title: "樂桃 Peach / 捷星 Jetstar（新千歲 CTS → 關西 KIX）",
          duration: "約 2 小時 10 分（直飛）",
          priceTwdRange: "NT$ 1,500 – 2,600 / 人",
          recommended: true,
          highlights:
            "班次多、早鳥含行李仍非常划算；適合直接銜接關西機場周邊或南大阪行程。",
          bookingUrl: googleDomesticUrl,
        },
        {
          mode: "新幹線／鐵路",
          title: "JR 北海道＋東北＋東海道新幹線（札幌 → 新函館北斗 → 東京 → 新大阪）",
          duration: "約 9.5 – 10.5 小時（需轉乘 2 次）",
          priceTwdRange: "約 NT$ 8,500+（或搭配 JR 全國 Pass）",
          highlights:
            "若單純從札幌直衝大阪並不划算且耗時；僅建議中途打算停留「函館、仙台或東京」玩 2–3 天時採用。",
          bookingUrl: "https://www.westjr.co.jp/global/tc/",
        },
        {
          mode: "夜行渡輪／巴士",
          title: "新日本海渡輪（小樽／苫小牧東港 → 舞鶴／敦賀港）",
          duration: "約 20 – 21 小時（船上過夜）",
          priceTwdRange: "約 NT$ 2,800 – 5,000 / 人",
          highlights:
            "慢旅特色體驗、可省一晚住宿費，船上有展望大浴場與餐廳；需預留港口接駁時間。",
          bookingUrl: "https://www.snf.jp/",
        },
      ],
    };
  }

  // 東京 -> 大阪 / 京都
  if (["TYO", "NRT", "HND"].includes(from) && to === "KIX") {
    return {
      fromCode: from,
      toCode: to,
      routeLabel: "東京 → 大阪（新大阪 / 關西）",
      suggestedDate,
      options: [
        {
          mode: "新幹線／鐵路",
          title: "東海道新幹線 Nozomi 希望號（東京站 → 新大阪）",
          duration: "約 2 小時 30 分",
          priceTwdRange: "約 NT$ 3,100 / 人",
          recommended: true,
          highlights: "班次每 10 分鐘一班、市中心直達市中心，免機場安檢最省力（選右側 E 席有機會看富士山）。",
          bookingUrl: "https://smart-ex.jp/en/index.php",
        },
        {
          mode: "國內線飛機",
          title: "羽田 HND → 伊丹 ITM / 關西 KIX 國內線",
          duration: "約 1 小時 10 分",
          priceTwdRange: "NT$ 2,200 – 3,000 / 人",
          highlights: "若持有外國人國內線優惠票價格比新幹線便宜，但需計入往返機場時間。",
          bookingUrl: googleDomesticUrl,
        },
      ],
    };
  }

  // 通用跨城開口段交通方案
  return {
    fromCode: from,
    toCode: to,
    routeLabel: `${from} → ${to} 國內跨城移動`,
    suggestedDate,
    options: [
      {
        mode: "國內線飛機",
        title: `${from} → ${to} 國內線直飛航班`,
        duration: "約 1.5 – 2.5 小時",
        priceTwdRange: "依訂票日期即時浮動",
        recommended: true,
        highlights: "長距離跨城最省時，建議提早 30–60 天預訂早鳥或外國人專屬優惠票。",
        bookingUrl: googleDomesticUrl,
      },
      {
        mode: "新幹線／鐵路",
        title: `${from} → ${to} 城際高鐵 / 特快列車`,
        duration: "視距離約 2 – 5 小時",
        priceTwdRange: "依區間票價或地區周遊券",
        highlights: "市中心對市中心移動方便，若行程含多次跨城可評估搭配鐵路周遊券。",
        bookingUrl: `https://www.google.com/maps/dir/${encodeURIComponent(from)}/${encodeURIComponent(to)}`,
      },
    ],
  };
}

export function mockSearchDeals(
  params: FlightSearchParams
): McpToolResponse<ExtendedFlightDealAnalysis> {
  const legs =
    params.legs.length > 0
      ? params.legs
      : [
          { from: "TPE", to: "TYO", date: "2026-05-10" },
          { from: "TYO", to: "TPE", date: "2026-05-15" },
        ];

  const firstLeg = legs[0];
  const secondLeg = legs[1];
  const lastDest = legs[0].to.toUpperCase();
  // 偵測「甲進乙出（Open-Jaw）」：例如第 1 段 TPE→CTS、第 2 段 KIX→TPE（去程抵達點 ≠ 回程出發點）
  const isOpenJaw =
    legs.length === 2 &&
    firstLeg.to.toUpperCase() !== secondLeg.from.toUpperCase();
  const isMultiCity = legs.length > 2 || isOpenJaw;
  const passengers = Math.max(1, params.passengers || 1);
  const flexibleDays = params.flexibleDays ?? 3;
  const prefText = (params.preferences ?? "").toLowerCase();

  let domesticTransfer: DomesticGapPlan | undefined;
  let openJawSummary: string | undefined;
  if (isOpenJaw) {
    const startMs = new Date(`${firstLeg.date}T00:00:00Z`).getTime();
    const endMs = new Date(`${secondLeg.date}T00:00:00Z`).getTime();
    const midDate =
      !Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs > startMs
        ? new Date(startMs + Math.round((endMs - startMs) * 0.5))
            .toISOString()
            .slice(0, 10)
        : firstLeg.date;
    domesticTransfer = buildDomesticTransferPlan(
      firstLeg.to,
      secondLeg.from,
      midDate,
      passengers
    );
    openJawSummary = `已自動識別為「${firstLeg.to.toUpperCase()} 進、${secondLeg.from.toUpperCase()} 出」國際開口行程：國際機票只需查去回這 2 段，國內移動（${firstLeg.to.toUpperCase()}→${secondLeg.from.toUpperCase()}）已於下方獨立提供交通方案。`;
  }

  const routeLabel = legs.map((l) => `${l.from.toUpperCase()}→${l.to.toUpperCase()}`).join(" / ");
  const baseFare = getBaseRouteFare(lastDest, isMultiCity);

  const wantDirect = /直飛|direct|不轉機/.test(prefText);
  const noLcc = /不考慮廉航|不要廉航|排除廉航|傳統航空|no.?lcc/.test(prefText);
  const avoidRedEye = /不搭紅眼|紅眼|早去|午去/.test(prefText);
  const needBaggage = /行李|托運|baggage/.test(prefText);
  const budgetMatch = prefText.match(/(\d{4,5})/);
  const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;

  const appliedConstraints: string[] = [];
  if (wantDirect) appliedConstraints.push("直飛優先");
  if (noLcc) appliedConstraints.push("不考慮廉航（僅傳統航空）");
  if (avoidRedEye) appliedConstraints.push("排除紅眼班次");
  if (needBaggage) appliedConstraints.push("需含 23kg 托運行李");
  if (maxBudget) appliedConstraints.push(`單人預算上限 NT$${maxBudget.toLocaleString()}`);
  if (isMultiCity) appliedConstraints.push("多點開口行程最佳化");

  // 若勾選不考慮廉航，國內段交通也同步排除樂桃／捷星等廉航選項
  if (noLcc && domesticTransfer) {
    domesticTransfer = {
      ...domesticTransfer,
      options: domesticTransfer.options.filter(
        (o) => !/樂桃|Peach|捷星|Jetstar|廉航/i.test(o.title)
      ),
    };
  }

  const compareLinks = buildLiveCompareLinks(legs, passengers);
  const googleLink = compareLinks[0]?.url ?? "https://www.google.com/travel/flights";
  const skyscannerLink = compareLinks[1]?.url ?? "https://www.skyscanner.com.tw/";
  const tripLink = compareLinks[3]?.url ?? "https://tw.trip.com/";

  const rawOptions: FlightOption[] = [
    {
      id: "flt-starlux",
      airline: "星宇航空 STARLUX（預估）",
      routeSummary: routeLabel,
      isDirect: true,
      durationMinutes: isMultiCity ? 215 : 195,
      priceTwd: Math.round(baseFare * 1.06),
      priceDiffFromAvgPercent: -12,
      bookingPlatform: "前往 Google Flights 查即時價",
      bookingUrl: googleLink,
      tags: ["直飛早去午回", "含 23kg 托運", "非紅眼"],
    },
    {
      id: "flt-eva",
      airline: "長榮航空 EVA Air（預估）",
      routeSummary: routeLabel,
      isDirect: true,
      durationMinutes: isMultiCity ? 220 : 200,
      priceTwd: Math.round(baseFare * 1.12),
      priceDiffFromAvgPercent: -8,
      bookingPlatform: "前往 Google Flights 查即時價",
      bookingUrl: googleLink,
      tags: ["直飛穩定", "含 23kg 托運", "改票彈性高"],
    },
    {
      id: "flt-lcc-combo",
      airline: "廉航混搭（樂桃 / 虎航不同點進出預估）",
      routeSummary: isMultiCity
        ? routeLabel
        : `${firstLeg.from.toUpperCase()}→${lastDest}（早班紅眼）`,
      isDirect: true,
      durationMinutes: 205,
      priceTwd: Math.round(baseFare * (needBaggage ? 0.84 : 0.72)),
      priceDiffFromAvgPercent: -27,
      bookingPlatform: "前往 Trip.com 查即時優惠",
      bookingUrl: tripLink,
      tags: needBaggage
        ? ["已加計 20kg 托運", "極致省錢"]
        : ["極致省錢", "僅含手提行李", "紅眼時段"],
    },
    {
      id: "flt-transfer",
      airline: "國泰 / 韓亞 轉機省錢組合（預估）",
      routeSummary: `${firstLeg.from.toUpperCase()}→轉機→${lastDest}`,
      isDirect: false,
      durationMinutes: 355,
      priceTwd: Math.round(baseFare * 0.79),
      priceDiffFromAvgPercent: -21,
      bookingPlatform: "前往 Skyscanner 比價",
      bookingUrl: skyscannerLink,
      tags: ["轉機省錢", "含 23kg 托運", "適合時間彈性旅客"],
    },
  ];

  // Filter & re-rank according to user constraints
  let filtered = rawOptions.filter((opt) => {
    if (wantDirect && !opt.isDirect) return false;
    if (noLcc && (opt.id === "flt-lcc-combo" || /廉航|樂桃|虎航|酷航/.test(opt.airline))) {
      return false;
    }
    if (avoidRedEye && opt.tags.some((t) => t.includes("紅眼"))) return false;
    if (maxBudget && opt.priceTwd > maxBudget) return false;
    return true;
  });

  if (filtered.length === 0) {
    // Graceful fallback: return cheapest option with note
    filtered = [...rawOptions].sort((a, b) => a.priceTwd - b.priceTwd).slice(0, 2);
    appliedConstraints.push("條件較嚴格，已自動放寬顯示最接近方案");
  } else {
    filtered.sort((a, b) => a.priceTwd - b.priceTwd);
  }

  // Build flexible date matrix (-flexibleDays .. +flexibleDays)
  const offsets = flexibleDays > 0 ? [-3, -2, -1, 0, 1, 2, 3] : [0];
  const modifiers: Record<number, number> = {
    [-3]: 0.94,
    [-2]: 0.86,
    [-1]: 0.92,
    [0]: 1.0,
    [1]: 1.08,
    [2]: 0.91,
    [3]: 0.96,
  };
  const baseLowest = filtered[0]?.priceTwd ?? baseFare;
  const calRaw = offsets.map((offset) => ({
    offsetDays: offset,
    date: shiftDate(firstLeg.date, offset),
    lowestPriceTwd: Math.round(baseLowest * (modifiers[offset] ?? 1)),
    isBest: false,
  }));
  const minCalPrice = Math.min(...calRaw.map((c) => c.lowestPriceTwd));
  const bestCal = calRaw.find((c) => c.lowestPriceTwd === minCalPrice);
  if (bestCal) bestCal.isBest = true;

  const groundTransit =
    DESTINATION_TRANSIT_MAP[lastDest] ??
    [
      {
        name: `${lastDest} 機場快線 + 市區 48 小時交通卡`,
        coverage: "機場往返 + 核心地鐵區間無限次搭乘",
        priceTwd: 820,
        recommendation: "出發前線上購買電子票通常可省 20%–30%。",
        purchaseUrl: "https://www.klook.com/",
      },
    ];

  return {
    server: "mcp-server-flight-transit",
    tool: "search_deals",
    mode: "mock",
    retrievedAt: new Date().toISOString(),
    sources: [
      {
        title: "Amadeus Flight Offers Search API (Mock)",
        url: "https://developers.amadeus.com/",
        provider: "Amadeus",
      },
      {
        title: "Skyscanner Price Calendar & Multi-City Index (Mock)",
        url: "https://www.skyscanner.com.tw/",
        provider: "Skyscanner",
      },
    ],
    data: {
      query: { ...params, legs, passengers, flexibleDays },
      cheapestDateSuggestion: bestCal
        ? `${bestCal.date} 出發最划算，單人最低 NT$${bestCal.lowestPriceTwd.toLocaleString()}（比原定日期省約 NT$${Math.max(0, baseLowest - bestCal.lowestPriceTwd).toLocaleString()}）`
        : "目前選擇日期已接近區間最低點",
      priceTrend: bestCal && bestCal.offsetDays < 0 ? "dropping" : "stable",
      options: filtered,
      groundTransit,
      flexibleCalendar: calRaw,
      appliedConstraints,
      compareLinks,
      isOpenJaw,
      openJawSummary,
      domesticTransfer,
      totalPriceNote:
        passengers > 1
          ? `共 ${passengers} 位旅客，最低組合總計約 NT$${(baseLowest * passengers).toLocaleString()}`
          : "顯示單人來回／多點含稅預估價",
      aiMoneySavingStrategy: {
        bestBuyWindow:
          "歷史曲線顯示出發前 42–60 天的週二／週三晚間最容易釋出低價艙等，建議開啟降價追蹤避開週五晚間下單。",
        recommendedPlatform:
          wantDirect || needBaggage || noLcc
            ? "已排除廉航：建議星宇／長榮／華航／ANA／JAL 官網直購開口票（含行李、改票彈性高、里程完整累積）。"
            : "去回程可分開購買廉航單程票（不同點進出更省），搭配 OTA 折扣碼再折 5%–8%。",
        creditCardTip:
          "優先使用海外／機票指定通路 3%–5% 回饋信用卡，並確認免費機場接送與旅遊不便險門檻。",
        promoHint: isMultiCity
          ? "已偵測多點行程（A-B-C-A）：採「甲進乙出」開口票搭配段間鐵路，通常比兩張來回票省下 15%–25% 與半天交通時間。"
          : "若行程彈性 ±2 天，改選週二或週三出發通常可再壓低 10%–14% 票價。",
      },
    },
  };
}
