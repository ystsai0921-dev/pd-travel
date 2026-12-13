import type { RouteLeg } from "../types";

export interface LiveComparePlatformLink {
  provider: "Google Flights" | "Skyscanner" | "Kayak" | "Trip.com";
  badge: string;
  url: string;
}

function toYYMMDD(dateStr: string): string {
  const clean = dateStr.replace(/-/g, "");
  return clean.length === 8 ? clean.slice(2) : clean;
}

// ============================================================
// Minimal pure-TS Protobuf encoder for Google Flights `?tfs=`
// Supports One-Way (2), Round-Trip (1), and Open-Jaw / Multi-City (3)
// ============================================================
function encodeVarint(value: number): number[] {
  const bytes: number[] = [];
  let v = value >>> 0;
  while (v > 0x7f) {
    bytes.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  bytes.push(v);
  return bytes;
}

function fieldVarint(fieldNum: number, value: number): number[] {
  return [...encodeVarint((fieldNum << 3) | 0), ...encodeVarint(value)];
}

function fieldBytes(fieldNum: number, payload: number[]): number[] {
  return [...encodeVarint((fieldNum << 3) | 2), ...encodeVarint(payload.length), ...payload];
}

function fieldString(fieldNum: number, text: string): number[] {
  const encoded = Array.from(new TextEncoder().encode(text));
  return fieldBytes(fieldNum, encoded);
}

function encodeAirport(iata: string): number[] {
  return [...fieldVarint(1, 1), ...fieldString(2, iata.toUpperCase())];
}

function encodeGoogleFlightsTfs(
  legs: RouteLeg[],
  passengers: number,
  tripType: 1 | 2 | 3
): string {
  const bytes: number[] = [
    ...fieldVarint(1, 28),
    ...fieldVarint(2, 2),
  ];

  for (const leg of legs) {
    const legPayload = [
      ...fieldString(2, leg.date),
      ...fieldBytes(13, encodeAirport(leg.from)),
      ...fieldBytes(14, encodeAirport(leg.to)),
    ];
    bytes.push(...fieldBytes(3, legPayload));
  }

  // Passengers: repeated varint field 8 (1 = Adult)
  const paxCount = Math.min(9, Math.max(1, passengers || 1));
  for (let i = 0; i < paxCount; i++) {
    bytes.push(...fieldVarint(8, 1));
  }

  // Cabin class: 1 = Economy
  bytes.push(...fieldVarint(9, 1));
  // Standard flags & trip type (1=RoundTrip, 2=OneWay, 3=MultiCity/OpenJaw)
  bytes.push(...fieldBytes(14, fieldVarint(1, 1)));
  bytes.push(...fieldVarint(19, tripType));

  // Base64URL encode (works in both Node & Browser)
  const base64 =
    typeof Buffer !== "undefined"
      ? Buffer.from(bytes).toString("base64")
      : btoa(String.fromCharCode(...bytes));
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * 依據使用者的確切航段（支援單程、來回與多點／不同點進出）、日期與人數，
 * 產生各大機票比價引擎的「精準預填查價連結」，點擊即看真實即時票價。
 */
export function buildLiveCompareLinks(
  legs: RouteLeg[],
  passengers: number
): LiveComparePlatformLink[] {
  const safeLegs =
    legs.length > 0
      ? legs
      : [
          { from: "TPE", to: "CTS", date: "2027-07-15" },
          { from: "KIX", to: "TPE", date: "2027-07-27" },
        ];

  const first = safeLegs[0];
  const second = safeLegs[1];
  const isOneWay = safeLegs.length === 1;
  const isRoundTrip =
    safeLegs.length === 2 &&
    first.from.toUpperCase() === second.to.toUpperCase() &&
    first.to.toUpperCase() === second.from.toUpperCase();
  const pax = Math.max(1, passengers || 1);

  // 1. Google Flights (native protobuf `tfs` parameter — pre-fills exact legs, dates & adults!)
  const tripType: 1 | 2 | 3 = isOneWay ? 2 : isRoundTrip ? 1 : 3;
  const tfs = encodeGoogleFlightsTfs(safeLegs, pax, tripType);
  const googleFlightsUrl = `https://www.google.com/travel/flights/search?tfs=${tfs}&curr=TWD&hl=zh-TW`;

  // 2. Kayak (native URL syntax supports round-trip & open-jaw/multi-city natively!)
  const kayakPath = safeLegs
    .map((l) => `${l.from.toUpperCase()}-${l.to.toUpperCase()}/${l.date}`)
    .join("/");
  const kayakUrl = `https://www.kayak.com.tw/flights/${kayakPath}/${pax}adults?sort=bestflight_a`;

  // 3. Skyscanner Taiwan
  const skyscannerUrl = isRoundTrip
    ? `https://www.skyscanner.com.tw/transport/flights/${first.from.toLowerCase()}/${first.to.toLowerCase()}/${toYYMMDD(first.date)}/${toYYMMDD(second.date)}/?adults=${pax}&currency=TWD`
    : `https://www.skyscanner.com.tw/transport/d/${safeLegs
        .map((l) => `${l.from.toLowerCase()}/${l.date}/${l.to.toLowerCase()}`)
        .join("/")}?adults=${pax}&currency=TWD`;

  // 4. Trip.com Taiwan
  const tripUrl = isRoundTrip
    ? `https://tw.trip.com/flights/${first.from.toLowerCase()}-to-${first.to.toLowerCase()}/tickets-${first.from.toLowerCase()}-${first.to.toLowerCase()}?dcity=${first.from.toLowerCase()}&acity=${first.to.toLowerCase()}&ddate=${first.date}&rdate=${second.date}&flighttype=rt&adult=${pax}&curr=TWD`
    : `https://tw.trip.com/flights/${first.from.toLowerCase()}-to-${first.to.toLowerCase()}/tickets-${first.from.toLowerCase()}-${first.to.toLowerCase()}?dcity=${first.from.toLowerCase()}&acity=${first.to.toLowerCase()}&ddate=${first.date}&flighttype=ow&adult=${pax}&curr=TWD`;

  return [
    { provider: "Google Flights", badge: "票價趨勢最準", url: googleFlightsUrl },
    { provider: "Skyscanner", badge: "廉航＋傳統比價", url: skyscannerUrl },
    { provider: "Kayak", badge: "多點開口最強", url: kayakUrl },
    { provider: "Trip.com", badge: "常有隱藏折扣碼", url: tripUrl },
  ];
}
