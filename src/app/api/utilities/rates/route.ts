import { NextResponse } from "next/server";

// Fallback rates (1 TWD -> Foreign Currency) in case upstream is unreachable
const FALLBACK_RATES_FROM_TWD: Record<string, number> = {
  TWD: 1,
  JPY: 4.75,
  KRW: 43.2,
  THB: 1.07,
  USD: 0.031,
  EUR: 0.0285,
  HKD: 0.242,
  SGD: 0.0415,
};

const TARGET_CURRENCIES = ["TWD", "JPY", "KRW", "THB", "USD", "EUR", "HKD", "SGD"];

export async function GET() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/TWD", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
        time_last_update_utc?: string;
      };
      if (json.result === "success" && json.rates) {
        const filtered: Record<string, number> = {};
        for (const code of TARGET_CURRENCIES) {
          filtered[code] = json.rates[code] ?? FALLBACK_RATES_FROM_TWD[code];
        }
        return NextResponse.json({
          ok: true,
          mode: "live",
          base: "TWD",
          rates: filtered,
          retrievedAt: new Date().toISOString(),
          providerUpdateUtc: json.time_last_update_utc ?? null,
          sourceUrl: "https://www.exchangerate-api.com/",
        });
      }
    }
  } catch {
    // Fall back gracefully
  }

  return NextResponse.json({
    ok: true,
    mode: "fallback",
    base: "TWD",
    rates: FALLBACK_RATES_FROM_TWD,
    retrievedAt: new Date().toISOString(),
    providerUpdateUtc: null,
    sourceUrl: "https://www.exchangerate-api.com/",
  });
}
