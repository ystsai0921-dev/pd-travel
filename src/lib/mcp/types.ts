export type McpServerId =
  | "mcp-server-flight-transit"
  | "mcp-server-local-poi"
  | "mcp-server-culture-calendar"
  | "mcp-server-social-sentiment"
  | "mcp-server-language-tutor";

export type McpRuntimeMode = "mock" | "live";

export interface DataSourceRef {
  title: string;
  url: string;
  provider: string;
}

export interface McpToolResponse<T> {
  server: McpServerId;
  tool: string;
  mode: McpRuntimeMode;
  retrievedAt: string; // ISO-8601 資料檢索時間
  sources: DataSourceRef[];
  data: T;
}

export interface McpServerDescriptor {
  id: McpServerId;
  displayName: string;
  description: string;
  endpointUrl: string;
  defaultPort: number;
  status: "mock-ready" | "connected" | "degraded";
  tools: string[];
}

// ============================================================
// 1. Flight & Transit (主軸一)
// ============================================================
export interface RouteLeg {
  from: string;
  to: string;
  date: string;
}

export interface FlightSearchParams {
  legs: RouteLeg[]; // 支援 A-B-A 或多點 A-B-C-A
  passengers: number;
  flexibleDays?: number; // 模糊日期搜尋，預設 ±3 天
  preferences?: string; // 限制條件或偏好 (如: 不搭紅眼、直飛優先)
}

export interface FlightOption {
  id: string;
  airline: string;
  routeSummary: string;
  isDirect: boolean;
  durationMinutes: number;
  priceTwd: number;
  priceDiffFromAvgPercent: number;
  bookingPlatform: string;
  bookingUrl: string;
  tags: string[];
}

export interface GroundTransitPass {
  name: string;
  coverage: string;
  priceTwd: number;
  recommendation: string;
  purchaseUrl: string;
}

export interface FlightDealAnalysis {
  query: FlightSearchParams;
  cheapestDateSuggestion: string;
  priceTrend: "dropping" | "stable" | "rising";
  options: FlightOption[];
  groundTransit: GroundTransitPass[];
  aiMoneySavingStrategy: {
    bestBuyWindow: string;
    recommendedPlatform: string;
    creditCardTip: string;
    promoHint: string;
  };
}

// ============================================================
// 2. Local POI & Food
// ============================================================
export type DomesticTransferMode =
  | "hkd-itm"
  | "cts-itm"
  | "cts-kix"
  | "shinkansen"
  | "ferry"
  | "auto";

export interface SelectedFlightPlan {
  airline: string;
  outboundFlightNo?: string;
  outboundDepartTime: string; // "10:10"
  outboundArriveTime: string; // "15:00"
  returnFlightNo?: string;
  returnDepartTime: string; // "13:10"
  returnArriveTime: string; // "15:05"
  totalPriceTwd?: number; // 全部人數總價（如 76877）
  notes?: string;
}

export interface PoiSearchParams {
  destination: string;
  destinations?: string[]; // 支援多點行程（如 ["札幌", "大阪"]）
  days: number;
  companionType?: "solo" | "couple" | "family" | "family_teens" | "seniors";
  dietaryRestrictions?: string[];
  transferDay?: number; // 使用者自選國內跨城移動日（例：Day 7）
  domesticTransferMode?: DomesticTransferMode; // 使用者自選國內移動方案
  selectedFlight?: SelectedFlightPlan; // 使用者鎖定的真實去回航班時間
}

export interface PoiItem {
  id: string;
  name: string;
  category: "attraction" | "food";
  area: string;
  openingHours: string;
  crowdLevel: "low" | "moderate" | "high";
  localRatioPercent: number; // 在地人 vs 觀光客比例 (在地人 %)
  mustTry: string[];
  dietaryFriendly: string[];
  reservationUrl?: string;
  estimatedCostTwd?: number;
  // 圖文詳情欄位
  imageUrl: string;
  description: string;
  accessInfo: string;
  bestVisitTime: string;
  insiderTip: string;
  googleMapsUrl: string;
}

export interface PoiSearchResult {
  destination: string;
  items: PoiItem[];
}

// ============================================================
// 3. Culture & Calendar (節日與人潮預警)
// ============================================================
export interface CultureCheckParams {
  destination: string;
  destinations?: string[];
  startDate: string;
  endDate: string;
}

export interface FestivalAlert {
  name: string;
  dateRange: string;
  severity: "info" | "warning" | "high";
  crowdAlert: string;
  avoidanceTip: string;
  alternativeSpot: string;
}

export interface CultureCalendarResult {
  destination: string;
  alerts: FestivalAlert[];
  culturalTaboos: string[];
}

// ============================================================
// 4. Social Sentiment (KOL 推薦 & 誠實豆沙包地雷雷達)
// ============================================================
export interface SentimentSearchParams {
  destination: string;
  destinations?: string[];
  focusKeywords?: string[];
}

export interface KolPick {
  title: string;
  creator: string;
  platform: "YouTube" | "Instagram" | "Threads" | "Xiaohongshu" | "PTT/Dcard";
  summary: string;
  sourceUrl: string;
  isDirectPost?: boolean; // true = 真實爬取之原始貼文連結；false = 精準關鍵字檢索連結
}

export interface PitfallAlert {
  placeName: string;
  severity: "warning" | "high";
  complaintFrequency: string;
  honestSummary: string; // 誠實豆沙包雷點摘要
  workaround: string;
  sourceUrl: string;
  isDirectPost?: boolean;
}

export interface SocialSentimentResult {
  destination: string;
  kolPicks: KolPick[];
  pitfallRadar: PitfallAlert[];
}

// ============================================================
// 5. Language Tutor (主軸二：旅遊英語 + 動態當地語言)
// ============================================================
export interface LanguageScenario {
  id: string;
  title: string;
  role: string;
  difficulty: "beginner" | "intermediate" | "survival";
  languages: string[];
  starterPromptEn: string;
  starterPromptLocal?: string;
}

export interface RoleplayTurnParams {
  scenarioId: string;
  targetLanguage: string; // "en" (預設旅遊英語) 或 "ja" | "ko" | "th" 等
  userMessage: string;
}

export interface RoleplayTurnResponse {
  scenarioId: string;
  targetLanguage: string;
  aiReply: string; // 簡短、口語化、鼓勵性強
  romanization?: string;
  translationZh: string;
  feedback: {
    naturalnessScore: number; // 1-100
    grammarFix: string;
    nativeTip: string;
  };
}
