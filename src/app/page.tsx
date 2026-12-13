import { generateUnifiedTripReport } from "@/lib/trip/generate-report";
import { TripDashboard } from "@/components/planner/trip-dashboard";

export default async function HomePage() {
  const initialReport = await generateUnifiedTripReport({
    originCode: "TPE",
    destinationCodes: ["CTS", "KIX"],
    startDate: "2027-07-15",
    endDate: "2027-07-27",
    passengers: 4,
    companionType: "family_teens",
    dietaryRestrictions: [],
    transferDay: 7,
    domesticTransferMode: "hkd-itm",
  });

  return <TripDashboard initialReport={initialReport} />;
}
