import { useEffect, useState } from "react";

const DAY = 86_400_000;

export const fmtTime = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s?(am|pm)$/i, (m) => " " + m.trim().toUpperCase());

/** "4:00 – 4:30 PM" (drops the first meridiem when both match, like the Figma copy). */
export function fmtRange(start: number, minutes: number) {
  const a = fmtTime(start);
  const b = fmtTime(start + minutes * 60_000);
  const [at, am] = a.split(" ");
  const [, bm] = b.split(" ");
  return am === bm ? `${at} – ${b}` : `${a} – ${b}`;
}

export const fmtDay = (ms: number) =>
  new Date(ms).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" }).replace(",", "");

/** "Thu, Oct 8" */
export function fmtDayComma(ms: number) {
  const d = new Date(ms);
  return `${d.toLocaleDateString("en-US", { weekday: "short" })}, ${d.toLocaleDateString("en-US", { month: "short" })} ${d.getDate()}`;
}

export function isToday(ms: number, now = Date.now()) {
  return new Date(ms).toDateString() === new Date(now).toDateString();
}

export function dayTile(ms: number, now = Date.now()) {
  const d = new Date(ms);
  const label = isToday(ms, now)
    ? "Today"
    : new Date(now + DAY).toDateString() === d.toDateString()
      ? "Tmrw"
      : d.toLocaleDateString("en-US", { weekday: "short" });
  return { label: label.toUpperCase(), day: d.getDate() };
}

/** "2h 15m", "45m", "3d" */
export function fmtIn(ms: number) {
  if (ms <= 0) return "now";
  const m = Math.round(ms / 60_000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h${m % 60 ? ` ${m % 60}m` : ""}`;
  return `${Math.floor(h / 24)}d`;
}

/** Re-renders every `ms` so countdowns stay live. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
