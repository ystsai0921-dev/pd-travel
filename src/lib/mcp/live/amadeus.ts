import type {
  FlightOption,
  FlightSearchParams,
  McpToolResponse,
} from "../types";
import {
  mockSearchDeals,
  type ExtendedFlightDealAnalysis,
} from "../mocks/flightTransit";
import { buildLiveCompareLinks } from "./flightLinks";

const AIRLINE_NAMES: Record<string, string> = {
  JX: "星宇航空 STARLUX",
  BR: "長榮航空 EVA Air",
  CI: "中華航空 China Airlines",
  IT: "台灣虎航 Tigerair",
  MM: "樂桃航空 Peach",
  JL: "日本航空 JAL",
  NH: "全日空 ANA",
  CX: "國泰航空 Cathay Pacific",
  KE: "大韓航空 Korean Air",
  OZ: "韓亞航空 Asiana",
  SQ: "新加坡航空 Singapore Airlines",
  TG: "泰國國際航空 Thai Airways",
  TR: "酷航 Scoot",
  SL: "泰獅航 Thai Lion Air",
  LJ: "真航空 Jin Air",
  TW: "德威航空 T'way",
  ZE: "易斯達航空 Eastar",
  AF: "法國航空 Air France",
  BA: "英國航空 British Airways",
};

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;

function getAmadeusBaseUrl(): string {
  return process.env.AMADEUS_ENV === "production"
    ? "https://api.amadeus.com"
    : "https://test.api.amadeus.com";
}

export function isAmadeusConfigured(): boolean {
  return Boolean(
    process.env.AMADEUS_CLIENT_ID?.trim() &&
      process.env.AMADEUS_CLIENT_SECRET?.trim()
  );
}

async function getAmadeusAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.accessToken;
  }

  const clientId = process.env.AMADEUS_CLIENT_ID!.trim();
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET!.trim();

  const res = await fetch(`${getAmadeusBaseUrl()}/v1/security/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Amadeus OAuth failed (${res.status})`);
  }

  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + (data.expires_in || 1700) * 1000,
  };
  return cachedToken.accessToken;
}

function parseIsoDurationMinutes(iso: string): number {
  const h = iso.match(/(\d+)H/);
  const m = iso.match(/(\d+)M/);
  return (h ? Number(h[1]) : 0) * 60 + (m ? Number(m[1]) : 0);
}

interface AmadeusOffer {
  id: string;
  validatingAirlineCodes?: string[];
  price: { total: string; currency: string };
  itineraries: {
    duration: string;
    segments: {
      departure: { iataCode: string; at: string };
      arrival: { iataCode: string; at: string };
      carrierCode: string;
      number: string;
    }[];
  }[];
}

/**
 * 串接真實 Amadeus Flight Offers Search v2 API（支援單程、來回與多點 A-B-C-A）
 */
export async function searchAmadeusLiveDeals(
  params: FlightSearchParams
): Promise<McpToolResponse<ExtendedFlightDealAnalysis>> {
  const token = await getAmadeusAccessToken();
  const legs = params.legs;
  const passengers = Math.max(1, params.passengers || 1);
  const prefText = (params.preferences ?? "").toLowerCase();
  const wantDirect = /直飛|direct|不轉機/.test(prefText);
  const noLcc = /不考慮廉航|不要廉航|排除廉航|傳統航空|no.?lcc/.test(prefText);

  const originDestinations = legs.map((leg, idx) => ({
    id: String(idx + 1),
    originLocationCode: leg.from.toUpperCase(),
    destinationLocationCode: leg.to.toUpperCase(),
    departureDateTimeRange: { date: leg.date },
  }));

  const travelers = Array.from({ length: passengers }, (_, idx) => ({
    id: String(idx + 1),
    travelerType: "ADULT",
  }));

  const flightFilters: Record<string, unknown> = {};
  if (wantDirect) {
    flightFilters.connectionRestriction = { maxNumberOfConnections: 0 };
  }
  if (noLcc) {
    flightFilters.carrierRestrictions = {
      excludedCarrierCodes: ["IT", "MM", "GK", "TR", "SL", "LJ", "TW", "ZE", "7C", "BX", "AK", "FD"],
    };
  }

  const body = {
    currencyCode: "TWD",
    originDestinations,
    travelers,
    sources: ["GDS"],
    searchCriteria: {
      maxFlightOffers: 8,
      flightFilters: Object.keys(flightFilters).length > 0 ? flightFilters : undefined,
    },
  };

  const res = await fetch(`${getAmadeusBaseUrl()}/v2/shopping/flight-offers`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    throw new Error(`Amadeus search failed (${res.status})`);
  }

  const json = (await res.json()) as { data?: AmadeusOffer[] };
  const offers = json.data ?? [];

  if (offers.length === 0) {
    throw new Error("Amadeus returned 0 offers");
  }

  const compareLinks = buildLiveCompareLinks(legs, passengers);
  const googleLink = compareLinks[0]?.url ?? "https://www.google.com/travel/flights";

  // 計算平均單人價，用來算每個方案「比均價省幾 %」
  const perPersonPrices = offers.map((o) =>
    Math.round(Number(o.price.total) / passengers)
  );
  const avgPrice =
    perPersonPrices.reduce((acc, p) => acc + p, 0) / perPersonPrices.length;

  const mappedOptions: FlightOption[] = offers.slice(0, 6).map((offer, idx) => {
    const carrier =
      offer.validatingAirlineCodes?.[0] ??
      offer.itineraries[0]?.segments[0]?.carrierCode ??
      "AIR";
    const airlineName = AIRLINE_NAMES[carrier] ?? `${carrier} 航空`;
    const isDirect = offer.itineraries.every((it) => it.segments.length === 1);
    const firstItinDuration = parseIsoDurationMinutes(
      offer.itineraries[0]?.duration ?? "PT3H"
    );
    const perPersonTwd = Math.round(Number(offer.price.total) / passengers);
    const diffPct = Math.round(((perPersonTwd - avgPrice) / avgPrice) * 100);
    const routeSummary = offer.itineraries
      .map((it) => {
        const segs = it.segments;
        return `${segs[0].departure.iataCode}→${segs[segs.length - 1].arrival.iataCode}`;
      })
      .join(" / ");

    const depTime = offer.itineraries[0]?.segments[0]?.departure.at.slice(11, 16);

    return {
      id: `amadeus-${offer.id}-${idx}`,
      airline: `${airlineName} (${carrier})`,
      routeSummary,
      isDirect,
      durationMinutes: firstItinDuration,
      priceTwd: perPersonTwd,
      priceDiffFromAvgPercent: diffPct,
      bookingPlatform: "Amadeus 即時 GDS 報價 · 前往 Google Flights 訂票",
      bookingUrl: googleLink,
      tags: [
        isDirect ? "即時直飛" : "轉機組合",
        depTime ? `去程 ${depTime} 起飛` : "即時艙等",
        "Amadeus LIVE",
      ],
    };
  });

  // 借用 mock 的地面交通、省錢攻略結構，但替換為真實即時報價
  const baseShell = mockSearchDeals(params);

  return {
    server: "mcp-server-flight-transit",
    tool: "search_deals",
    mode: "live",
    retrievedAt: new Date().toISOString(),
    sources: [
      {
        title: "Amadeus Flight Offers Search v2 (LIVE)",
        url: "https://developers.amadeus.com/",
        provider: "Amadeus GDS Live",
      },
      ...compareLinks.map((l) => ({
        title: `${l.provider} 即時查價`,
        url: l.url,
        provider: l.provider,
      })),
    ],
    data: {
      ...baseShell.data,
      options: mappedOptions,
      compareLinks,
      totalPriceNote: `Amadeus 即時報價：${passengers} 位成人最低約 NT$${(
        mappedOptions[0].priceTwd * passengers
      ).toLocaleString()}`,
    },
  };
}
