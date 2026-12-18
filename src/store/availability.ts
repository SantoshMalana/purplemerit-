import { create } from "zustand";
import { persist } from "zustand/middleware";

export const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export type DayKey = (typeof DAYS)[number];
export const dayName = (d: DayKey) => d[0].toUpperCase() + d.slice(1);

/** Minutes from midnight. */
export interface Range {
  start: number;
  end: number;
}
export interface DayHours {
  enabled: boolean;
  ranges: Range[];
}
export interface Unavailable {
  id: string;
  from: string; // yyyy-mm-dd
  to: string;
  label: string;
}
export interface Rules {
  breakBetween: number; // minutes
  notice: number; // hours
  bookUpTo: number; // days
}
export interface Pricing {
  video: { 15: number; 30: number; 60: number };
  voice: { 15: number; 30: number; 60: number };
  enabled: { video: boolean; voice: boolean };
}

export interface AvailabilityDraft {
  timezone: string;
  week: Record<DayKey, DayHours>;
  unavailable: Unavailable[];
  rules: Rules;
  pricing: Pricing;
}

const h = (hh: number, mm = 0) => hh * 60 + mm;

export const DEFAULT_RULES: Rules = { breakBetween: 15, notice: 24, bookUpTo: 30 };

export function defaultDraft(): AvailabilityDraft {
  const year = new Date().getFullYear();
  return {
    timezone: "Asia/Kolkata (IST)",
    week: {
      monday: { enabled: true, ranges: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
      tuesday: { enabled: true, ranges: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
      wednesday: { enabled: true, ranges: [{ start: h(10), end: h(18) }] },
      thursday: { enabled: true, ranges: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
      friday: { enabled: true, ranges: [{ start: h(10), end: h(16) }] },
      saturday: { enabled: true, ranges: [{ start: h(11), end: h(14) }] },
      sunday: { enabled: false, ranges: [] },
    },
    unavailable: [{ id: "u1", from: `${year}-10-15`, to: `${year}-10-18`, label: "Travelling" }],
    rules: { ...DEFAULT_RULES },
    pricing: {
      video: { 15: 800, 30: 1500, 60: 2800 },
      voice: { 15: 500, 30: 900, 60: 1600 },
      enabled: { video: true, voice: true },
    },
  };
}

interface AvailabilityState {
  saved: AvailabilityDraft;
  save: (d: AvailabilityDraft) => void;
}

export const useAvailability = create<AvailabilityState>()(
  persist((set) => ({ saved: defaultDraft(), save: (d) => set({ saved: d }) }), { name: "ca.availability" }),
);

/* ---------------------------------- utils --------------------------------- */

export function fmtMin(m: number, withMeridiem = true) {
  const hh = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const ap = hh < 12 ? "AM" : "PM";
  return `${h12}:${String(mm).padStart(2, "0")}${withMeridiem ? ` ${ap}` : ""}`;
}

export function fmtRangeMin(r: Range) {
  const mer = (m: number) => ((m % 1440) < 720 ? "AM" : "PM");
  return mer(r.start) === mer(r.end) ? `${fmtMin(r.start, false)} – ${fmtMin(r.end)}` : `${fmtMin(r.start)} – ${fmtMin(r.end)}`;
}

export const sameRanges = (a: Range[], b: Range[]) =>
  a.length === b.length && a.every((r, i) => r.start === b[i].start && r.end === b[i].end);

export const overlaps = (a: Range, b: Range) => a.start < b.end && b.start < a.end;

export const SLOTS = Array.from({ length: 48 }, (_, i) => i * 30); // 12:00 AM … 11:30 PM
