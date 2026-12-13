import type { SelectedFlightPlan } from "@/lib/mcp/types";

export const SELECTED_FLIGHT_STORAGE_KEY = "pd_travel_selected_flight_v1";

export function loadSelectedFlight(): SelectedFlightPlan | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SELECTED_FLIGHT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SelectedFlightPlan;
  } catch {
    return null;
  }
}

export function saveSelectedFlight(plan: SelectedFlightPlan | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!plan) {
      localStorage.removeItem(SELECTED_FLIGHT_STORAGE_KEY);
    } else {
      localStorage.setItem(SELECTED_FLIGHT_STORAGE_KEY, JSON.stringify(plan));
    }
  } catch {
    // ignore storage errors
  }
}

export function parseTimeToMinutes(hhmm: string): number | null {
  const m = hhmm.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function shiftTime(hhmm: string, deltaMinutes: number, fallback: string): string {
  const mins = parseTimeToMinutes(hhmm);
  if (mins === null) return fallback;
  return formatMinutesToTime(mins + deltaMinutes);
}
