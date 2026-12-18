import type { UpcomingCall } from "@/store/bookings";

export const JOIN_WINDOW_MS = 10 * 60_000;

export type CallPhase = "scheduled" | "joinable" | "live" | "ended";

/**
 * C1  scheduled — more than 10 min away ("Opens at 3:50 PM")
 * C48 joinable  — within 10 min ("Starts in 8 min" + Join)
 * C50 live      — start time passed, call still running ("Live" + Join now)
 */
export function callPhase(u: UpcomingCall, now: number): CallPhase {
  const diff = u.start - now;
  if (diff > JOIN_WINDOW_MS) return "scheduled";
  if (diff > 0) return "joinable";
  if (now < u.start + u.duration * 60_000) return "live";
  return "ended";
}

export const minutesUntil = (u: UpcomingCall, now: number) => Math.max(1, Math.ceil((u.start - now) / 60_000));
export const minutesSince = (u: UpcomingCall, now: number) => Math.max(0, Math.floor((now - u.start) / 60_000));
