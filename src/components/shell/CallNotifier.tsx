import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Video, X } from "lucide-react";
import { Avatar } from "@/components/ui";
import { callPhase, minutesUntil } from "@/lib/callState";
import { useNow } from "@/lib/time";
import { useBookings } from "@/store/bookings";
import { typeLabel } from "@/components/bookings/parts";

/**
 * C51  — Any page: upcoming call notification (10 min before)
 * C51b — Any page: call started notification
 * Floating card, top-right, on every dashboard page.
 */
export function CallNotifier() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const upcoming = useBookings((s) => s.upcoming);
  const now = useNow(1000);
  const [dismissed, setDismissed] = useState<Record<string, true>>({});
  const [snoozeUntil, setSnoozeUntil] = useState<Record<string, number>>({});

  const next = useMemo(
    () => upcoming.filter((u) => ["joinable", "live"].includes(callPhase(u, now))).sort((a, b) => a.start - b.start)[0],
    [upcoming, now],
  );
  // Bookings pages show these states inline (C48 / C50) and keep their header actions clear,
  // so the floating card is for every other page.
  if (!next || pathname.startsWith("/call/") || pathname.startsWith("/bookings")) return null;

  const phase = callPhase(next, now);
  const key = `${next.id}:${phase}`;
  if (dismissed[key] || (snoozeUntil[next.id] ?? 0) > now) return null;
  const first = next.name.split(" ")[0];
  const live = phase === "live";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 top-4 z-30 w-[calc(100%-2rem)] max-w-[340px] animate-pop-in rounded-2xl border border-line bg-white p-4 font-inter shadow-[0_12px_32px_rgba(0,0,0,0.12)] sm:right-6 sm:top-5"
    >
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => setDismissed((d) => ({ ...d, [key]: true }))}
        className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-md text-muted hover:bg-surface-sunken"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <div className="flex gap-3 pr-6">
        <Avatar name={next.name} size={32} />
        <div className="min-w-0">
          {live ? (
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-danger">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" /> Live now
            </p>
          ) : (
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Starts in {minutesUntil(next, now)} min</p>
          )}
          <p className="mt-0.5 text-[15px] font-semibold leading-5 text-ink">
            {live ? `${first} is waiting — your call has started` : `Your call with ${first} is coming up`}
          </p>
          <p className="mt-0.5 text-[12px] text-muted">
            {next.name} · {typeLabel(next.type)} · {next.duration} min
          </p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {live ? (
          <button
            type="button"
            onClick={() => setDismissed((d) => ({ ...d, [key]: true }))}
            className="h-9 rounded-field border border-line text-[13px] font-semibold text-ink hover:bg-surface"
          >
            Dismiss
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSnoozeUntil((s) => ({ ...s, [next.id]: Math.min(now + 5 * 60_000, next.start) }))}
            className="h-9 rounded-field border border-line text-[13px] font-semibold text-ink hover:bg-surface"
          >
            Remind me in 5 min
          </button>
        )}
        <button
          type="button"
          onClick={() => nav(`/call/${next.id}`)}
          className={`flex h-9 items-center justify-center gap-1.5 rounded-field text-[13px] font-semibold text-white ${
            live ? "bg-[#E5484D] hover:bg-danger" : "bg-ink hover:bg-ink-soft"
          }`}
        >
          <Video className="h-3.5 w-3.5" /> {live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </div>
  );
}
