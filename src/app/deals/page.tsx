import { mcpClient, type RouteLeg } from "@/lib/mcp";
import { DealsExplorer } from "@/components/deals/deals-explorer";

function parseLegsParam(raw?: string): RouteLeg[] | null {
  if (!raw) return null;
  const parsed: RouteLeg[] = [];
  for (const token of raw.split(",")) {
    // Format: FROM-TO-YYYY-MM-DD
    const match = token.trim().match(/^([A-Za-z]{3})-([A-Za-z]{3})-(\d{4}-\d{2}-\d{2})$/);
    if (match) {
      parsed.push({
        from: match[1].toUpperCase(),
        to: match[2].toUpperCase(),
        date: match[3],
      });
    }
  }
  return parsed.length > 0 ? parsed : null;
}

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<{ legs?: string; passengers?: string }>;
}) {
  const sp = await searchParams;
  const parsedLegs = parseLegsParam(sp.legs);
  const parsedPassengers = Math.min(
    9,
    Math.max(1, Number(sp.passengers) || 4)
  );

  // 預設：台北出發，札幌(CTS)進、大阪關西(KIX)出，2027/07/15–2027/07/27，4 人
  const initialResponse = await mcpClient.searchFlightDeals({
    legs: parsedLegs ?? [
      { from: "TPE", to: "CTS", date: "2027-07-15" },
      { from: "KIX", to: "TPE", date: "2027-07-27" },
    ],
    passengers: parsedPassengers,
    flexibleDays: 3,
  });

  return <DealsExplorer initialResponse={initialResponse} />;
}
