import { findAirportByCode } from "@/lib/airports";
import { mcpClient } from "@/lib/mcp";
import type { ExtendedFlightDealAnalysis } from "@/lib/mcp/mocks/flightTransit";
import type { ExtendedPoiSearchResult } from "@/lib/mcp/mocks/localPoi";
import type { RichLanguageScenario } from "@/lib/mcp/mocks/languageTutor";
import type {
  CultureCalendarResult,
  DomesticTransferMode,
  McpToolResponse,
  RouteLeg,
  SelectedFlightPlan,
  SocialSentimentResult,
} from "@/lib/mcp/types";

export interface TripGenerateInput {
  originCode: string;
  destinationCodes: string[]; // 支援單點 [TYO] 或多點 [CTS, KIX]
  startDate: string;
  endDate: string;
  passengers: number;
  companionType: "solo" | "couple" | "family" | "family_teens" | "seniors";
  dietaryRestrictions: string[];
  transferDay?: number; // 國內跨城移動日（Day 2 ~ Day N-1）
  domesticTransferMode?: DomesticTransferMode; // 國內跨城移動方案
  selectedFlight?: SelectedFlightPlan; // 使用者鎖定的真實航班
}

export interface UnlockedLanguagePack {
  defaultLang: "en";
  localLangCode: "ja" | "ko" | "th" | "fr" | "en";
  localLangLabel: string;
  sampleScenarios: RichLanguageScenario[];
}

export interface UnifiedTripReport {
  schemaVersion: "1.0";
  generatedAt: string;
  input: TripGenerateInput;
  summary: {
    routeTitle: string;
    primaryDestinationName: string;
    days: number;
    isMultiCity: boolean;
  };
  flightDeals: McpToolResponse<ExtendedFlightDealAnalysis>;
  localPoi: McpToolResponse<ExtendedPoiSearchResult>;
  cultureCalendar: McpToolResponse<CultureCalendarResult>;
  socialSentiment: McpToolResponse<SocialSentimentResult>;
  languagePack: UnlockedLanguagePack;
}

function calcDays(startDate: string, endDate: string): number {
  const s = new Date(`${startDate}T00:00:00Z`).getTime();
  const e = new Date(`${endDate}T00:00:00Z`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 5;
  return Math.min(14, Math.max(1, Math.round((e - s) / 86400000) + 1));
}

function detectLocalLanguage(destCode: string): {
  code: "ja" | "ko" | "th" | "fr" | "en";
  label: string;
} {
  const c = destCode.toUpperCase();
  if (["TYO", "NRT", "HND", "KIX", "CTS", "FUK", "OKA", "NGO", "SDJ"].includes(c)) {
    return { code: "ja", label: "旅遊日語 (JA)" };
  }
  if (["ICN", "GMP", "PUS", "CJU"].includes(c)) {
    return { code: "ko", label: "旅遊韓語 (KO)" };
  }
  if (["BKK", "DMK", "CNX", "HKT"].includes(c)) {
    return { code: "th", label: "旅遊泰語 (TH)" };
  }
  if (["CDG"].includes(c)) {
    return { code: "fr", label: "旅遊法語 (FR)" };
  }
  return { code: "en", label: "國際旅遊英語 (EN)" };
}

function buildLegs(input: TripGenerateInput): RouteLeg[] {
  const origin = input.originCode.toUpperCase();
  const dests = input.destinationCodes.map((d) => d.toUpperCase()).filter(Boolean);
  if (dests.length === 0) {
    return [
      { from: origin, to: "CTS", date: input.startDate },
      { from: "KIX", to: origin, date: input.endDate },
    ];
  }
  if (dests.length === 1) {
    return [
      { from: origin, to: dests[0], date: input.startDate },
      { from: dests[0], to: origin, date: input.endDate },
    ];
  }

  // 若有多個目的地且同屬一個國家（例如 CTS 札幌進、KIX 大阪出），
  // 國際機票只需查詢「甲進乙出」這 2 段開口票，國內跨城段由 domesticTransfer 獨立提供交通方案！
  const firstAirport = findAirportByCode(dests[0]);
  const lastAirport = findAirportByCode(dests[dests.length - 1]);
  const sameCountryOpenJaw =
    dests.length === 2 &&
    firstAirport &&
    lastAirport &&
    firstAirport.countryZh === lastAirport.countryZh;

  if (sameCountryOpenJaw) {
    return [
      { from: origin, to: dests[0], date: input.startDate },
      { from: dests[1], to: origin, date: input.endDate },
    ];
  }

  // 跨國多點 A -> B -> C -> A：平均分配中段日期
  const startMs = new Date(`${input.startDate}T00:00:00Z`).getTime();
  const endMs = new Date(`${input.endDate}T00:00:00Z`).getTime();
  const totalSpan = !Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs > startMs ? endMs - startMs : 0;

  const legs: RouteLeg[] = [{ from: origin, to: dests[0], date: input.startDate }];
  for (let i = 0; i < dests.length - 1; i++) {
    const ratio = (i + 1) / dests.length;
    const midDate =
      totalSpan > 0
        ? new Date(startMs + Math.round(totalSpan * ratio)).toISOString().slice(0, 10)
        : input.startDate;
    legs.push({ from: dests[i], to: dests[i + 1], date: midDate });
  }
  legs.push({ from: dests[dests.length - 1], to: origin, date: input.endDate });
  return legs;
}

export async function generateUnifiedTripReport(
  input: TripGenerateInput
): Promise<UnifiedTripReport> {
  const days = calcDays(input.startDate, input.endDate);
  const legs = buildLegs(input);
  const primaryDestCode = input.destinationCodes[0] || "TYO";
  const primaryAirport = findAirportByCode(primaryDestCode);
  const primaryDestinationName = primaryAirport?.cityZh ?? primaryDestCode;
  const originAirport = findAirportByCode(input.originCode);
  const originLabel = originAirport ? `${originAirport.cityZh}(${originAirport.code})` : input.originCode;
  const destLabels = input.destinationCodes.map((code) => {
    const ap = findAirportByCode(code);
    return ap ? `${ap.cityZh}(${ap.code})` : code;
  });

  const destCityNames = input.destinationCodes.map((code) => {
    const ap = findAirportByCode(code);
    return ap?.cityZh ?? code;
  });

  const [flightDeals, localPoi, cultureCalendar, socialSentiment, scenariosRes] =
    await Promise.all([
      mcpClient.searchFlightDeals({
        legs,
        passengers: input.passengers,
        flexibleDays: 3,
      }),
      mcpClient.searchLocalPoi({
        destination: destCityNames.join(" → "),
        destinations: destCityNames,
        days,
        companionType: input.companionType,
        dietaryRestrictions: input.dietaryRestrictions,
        transferDay: input.transferDay,
        domesticTransferMode: input.domesticTransferMode,
        selectedFlight: input.selectedFlight,
      }),
      mcpClient.checkCultureCalendar({
        destination: destCityNames.join(" → "),
        destinations: destCityNames,
        startDate: input.startDate,
        endDate: input.endDate,
      }),
      mcpClient.analyzeSocialSentiment({
        destination: destCityNames.join(" → "),
        destinations: destCityNames,
      }),
      mcpClient.listLanguageScenarios(),
    ]);

  const localLang = detectLocalLanguage(primaryDestCode);

  return {
    schemaVersion: "1.0",
    generatedAt: new Date().toISOString(),
    input,
    summary: {
      routeTitle: `${originLabel} → ${destLabels.join(" → ")} → ${originLabel}`,
      primaryDestinationName,
      days,
      isMultiCity: input.destinationCodes.length > 1,
    },
    flightDeals,
    localPoi,
    cultureCalendar,
    socialSentiment,
    languagePack: {
      defaultLang: "en",
      localLangCode: localLang.code,
      localLangLabel: localLang.label,
      sampleScenarios: scenariosRes.data.slice(0, 3),
    },
  };
}
