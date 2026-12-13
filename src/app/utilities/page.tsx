import { UtilitiesWorkbench } from "@/components/utilities/utilities-workbench";

export default async function UtilitiesPage() {
  const fallbackRates = {
    mode: "fallback",
    rates: {
      TWD: 1,
      JPY: 4.75,
      KRW: 43.2,
      THB: 1.07,
      USD: 0.031,
      EUR: 0.0285,
      HKD: 0.242,
      SGD: 0.0415,
    },
    retrievedAt: new Date().toISOString(),
  };

  let initialRates = fallbackRates;
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/TWD", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const json = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
      };
      if (json.result === "success" && json.rates) {
        initialRates = {
          mode: "live",
          rates: {
            TWD: 1,
            JPY: json.rates.JPY ?? fallbackRates.rates.JPY,
            KRW: json.rates.KRW ?? fallbackRates.rates.KRW,
            THB: json.rates.THB ?? fallbackRates.rates.THB,
            USD: json.rates.USD ?? fallbackRates.rates.USD,
            EUR: json.rates.EUR ?? fallbackRates.rates.EUR,
            HKD: json.rates.HKD ?? fallbackRates.rates.HKD,
            SGD: json.rates.SGD ?? fallbackRates.rates.SGD,
          },
          retrievedAt: new Date().toISOString(),
        };
      }
    }
  } catch {
    // Use fallback rates cleanly
  }

  return <UtilitiesWorkbench initialRates={initialRates} />;
}
