// src/services/calendar.ts
import { apiFetch } from "./api";

export interface CalendarEvent {
  success: boolean;
  event?: Record<string, unknown>;
}

export async function addCalendarEvent(input: {
  title: string;
  start: string;
  end?: string;
  description?: string;
  calendar_id?: string;
  user_access_token?: string;
}): Promise<CalendarEvent> {
  return apiFetch<CalendarEvent>("/calendar/insert", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function addPlan30(input: {
  title: string;
  steps: string[];
  start_date: string;
  region?: "IN" | "US" | "EU";
  days?: number;
  slot_time?: string;
  minutes_per_step?: number;
  spacing_days?: number;
  calendar_id?: string;
  user_access_token?: string;
  download_ics?: boolean;
}): Promise<{ success: boolean; count?: number; events?: unknown[]; fallback?: "ics" }> {
  return apiFetch("/calendar/plan30", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
