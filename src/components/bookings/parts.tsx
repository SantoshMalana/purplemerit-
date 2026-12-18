import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  MoreHorizontal,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Video,
  XCircle,
} from "lucide-react";
import { Avatar, Popover, toast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import { dayTile, fmtDayComma, fmtIn, fmtRange, fmtTime, isToday } from "@/lib/time";
import { callPhase, minutesSince, minutesUntil } from "@/lib/callState";
import { inr, type CallRequest, type CallType, type UpcomingCall } from "@/store/bookings";

export const TypeIcon = ({ type, className = "h-3.5 w-3.5" }: { type: CallType; className?: string }) =>
  type === "video" ? <Video className={className} strokeWidth={1.75} /> : <Phone className={className} strokeWidth={1.75} />;

export const typeLabel = (t: CallType) => (t === "video" ? "Video" : "Voice");

export function SectionLabel({ children, count }: { children: string; count?: number }) {
  return (
    <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
      {children}
      {count !== undefined && (
        <span className="grid h-[18px] min-w-[18px] place-items-center rounded-[5px] bg-surface-sunken px-1 text-[10px] text-ink">
          {count}
        </span>
      )}
    </p>
  );
}

export function RespondPill({ hours }: { hours: number }) {
  return (
    <span className="inline-flex h-[22px] items-center gap-1 rounded-full bg-warn-soft px-2 text-[11px] font-medium text-[#C2410C]">
      <Clock className="h-3 w-3" strokeWidth={2} /> Respond in {hours}h
    </span>
  );
}

/* ---------------------------------- stats --------------------------------- */

const STATS = [
  { label: "Total live streams", value: "1,000" },
  { label: "Total video calls", value: "1,000" },
  { label: "Total audio calls", value: "1,000" },
  { label: "Total bookings", value: "1,000" },
];

export function StatsRow({ upcoming }: { upcoming: number }) {
  return (
    <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
      {STATS.map((s, i) => (
        <div key={s.label} className="rounded-xl border border-line p-2.5">
          <div className="rounded-lg bg-surface-sunken px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[13px] text-muted">
              <span className="grid h-4 w-4 place-items-center rounded bg-brand-soft text-brand">
                <Radio className="h-2.5 w-2.5" strokeWidth={2.5} />
              </span>
              {s.label}
            </p>
            <p className="mt-1 pl-[22px] text-[17px] font-semibold text-ink">{i === 3 ? (1000 + upcoming).toLocaleString("en-IN") : s.value}</p>
          </div>
          <p className="mt-3 flex items-center gap-1.5 px-1 text-[13px] text-muted">
            <TrendingUp className="h-3.5 w-3.5 text-success" strokeWidth={2} />
            <span className="font-medium text-success">+12</span> from last week
          </p>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- request -------------------------------- */

export function RequestCard({
  r,
  selected,
  onView,
  onAccept,
  onDecline,
}: {
  r: CallRequest;
  selected?: boolean;
  onView: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <article
      className={cn(
        "rounded-xl border bg-white p-4 transition-shadow sm:p-5",
        selected ? "border-[1.5px] border-ink" : "border-line hover:shadow-[0_2px_8px_rgba(0,0,0,0.05)]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 gap-2.5">
          <Avatar name={r.name} size={24} className="mt-0.5" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2.5 text-[15px] font-semibold text-ink">
              {r.name}
              <span className="flex items-center gap-1 text-[12px] font-normal text-muted">
                <TypeIcon type={r.type} /> {typeLabel(r.type)} · {r.duration} min
              </span>
            </p>
            <p className="mt-0.5 text-[13px] text-muted">
              {r.handle} · {r.context}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[16px] font-semibold text-ink">{inr(r.price)}</span>
          <RespondPill hours={r.respondInH} />
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-[13px] text-ink">
        <CalendarDays className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
        {fmtDayComma(r.start)} · {fmtRange(r.start, r.duration)}
      </p>
      {r.conflict && (
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-surface-sunken px-2 py-1 text-[11px] text-muted">
          <Clock className="h-3 w-3" strokeWidth={2} /> 1 other request for this time · the first one you accept gets the slot
        </p>
      )}
      <p className="mt-2 line-clamp-1 text-[13px] text-primary">“{r.message.split("!")[0]}{r.message.includes("!") ? "!" : ""}”</p>

      <div className="mt-4 flex items-center justify-between">
        <button type="button" onClick={onView} className="flex items-center gap-1 text-[13px] font-medium text-primary hover:text-ink">
          View details <ChevronRight className="h-3.5 w-3.5" />
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onDecline}
            className="h-9 rounded-field border border-line bg-white px-3.5 text-[13px] font-semibold text-ink transition-colors hover:bg-surface"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="h-9 rounded-field bg-ink px-4 text-[13px] font-semibold text-white transition-colors hover:bg-ink-soft"
          >
            Accept
          </button>
        </div>
      </div>
    </article>
  );
}

/* --------------------------------- upcoming ------------------------------- */

export function UpcomingRow({
  u,
  now,
  onDetails,
  onCancel,
}: {
  u: UpcomingCall;
  now: number;
  onDetails: () => void;
  onCancel: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const nav = useNavigate();
  const phase = callPhase(u, now);
  const tile = dayTile(u.start, now);
  const today = isToday(u.start, now);
  return (
    <li className="flex items-center gap-4 px-4 py-3.5">
      <div
        className={cn(
          "grid h-[52px] w-[52px] shrink-0 place-items-center rounded-lg text-center leading-none",
          today ? "bg-ink text-white" : "bg-surface-sunken text-ink",
        )}
      >
        <span>
          <span className={cn("block text-[9px] font-medium tracking-wide", today ? "text-white/70" : "text-muted")}>{tile.label}</span>
          <span className="mt-1 block text-[18px] font-semibold">{tile.day}</span>
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
          <Avatar name={u.name} size={20} /> {u.name}
        </p>
        <p className="mt-1 flex items-center gap-1.5 truncate text-[12px] text-muted">
          <TypeIcon type={u.type} className="h-3 w-3" /> {fmtRange(u.start, u.duration)} · {typeLabel(u.type)} · {u.duration} min ·{" "}
          {inr(u.price)}
        </p>
      </div>
      {phase === "live" ? (
        <span className="flex items-center gap-2">
          <span className="hidden h-[22px] items-center gap-1 rounded-full bg-danger-soft px-2 text-[11px] font-semibold text-danger sm:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" /> Live
          </span>
          <button
            type="button"
            onClick={() => nav(`/call/${u.id}`)}
            className="flex h-8 items-center gap-1.5 rounded-field bg-[#E5484D] px-3 text-[12px] font-semibold text-white hover:bg-danger"
          >
            <Video className="h-3.5 w-3.5" /> Join now
          </button>
        </span>
      ) : phase === "joinable" ? (
        <span className="flex items-center gap-2">
          <span className="hidden h-[22px] items-center gap-1 rounded-full bg-success-soft px-2 text-[11px] font-medium text-success sm:inline-flex">
            <Clock className="h-3 w-3" /> Starts in {minutesUntil(u, now)} min
          </span>
          <button
            type="button"
            onClick={() => nav(`/call/${u.id}`)}
            className="flex h-8 items-center gap-1.5 rounded-field bg-ink px-3 text-[12px] font-semibold text-white hover:bg-ink-soft"
          >
            <Video className="h-3.5 w-3.5" /> Join
          </button>
        </span>
      ) : today ? (
        <span className="hidden items-center gap-1.5 text-[12px] text-ink sm:flex">
          <Clock className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
          Starts in {fmtIn(u.start - now)}
        </span>
      ) : (
        <button
          type="button"
          onClick={onDetails}
          className="h-8 rounded-field border border-line px-3 text-[12px] font-semibold text-ink hover:bg-surface"
        >
          Details
        </button>
      )}
      <div className="relative">
        <button
          type="button"
          aria-label={`More actions for ${u.name}`}
          onClick={() => setMenu((v) => !v)}
          className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-surface-sunken hover:text-ink"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
        <Popover open={menu} onClose={() => setMenu(false)} className="w-52 p-1">
          <button
            type="button"
            onClick={() => {
              setMenu(false);
              onDetails();
            }}
            className="flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-[13px] text-ink hover:bg-surface-sunken"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View details
          </button>
          <button
            type="button"
            onClick={() => {
              setMenu(false);
              onCancel();
            }}
            className="flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-[13px] font-medium text-danger hover:bg-danger-soft"
          >
            <XCircle className="h-3.5 w-3.5" /> Cancel this call
          </button>
        </Popover>
      </div>
    </li>
  );
}

/* ----------------------------------- rail --------------------------------- */

export function NextCallCard({ u, now }: { u?: UpcomingCall; now: number }) {
  const nav = useNavigate();
  if (!u)
    return (
      <div className="rounded-2xl bg-ink p-4 text-white">
        <span className="rounded-md bg-white/10 px-2 py-1 text-[11px] text-white/80">Next call</span>
        <p className="mt-4 text-[14px] text-white/80">No calls scheduled yet. Accepted requests show up here.</p>
      </div>
    );
  const phase = callPhase(u, now);
  const first = u.name.split(" ")[0];
  const live = phase === "live";
  return (
    <div className="rounded-2xl bg-ink p-4 text-white">
      <div className="flex items-center justify-between">
        {live ? (
          <span className="flex items-center gap-1.5 rounded-md bg-[#E5484D]/20 px-2 py-1 text-[11px] font-medium text-[#FF8A8D]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF6369]" /> Live now
          </span>
        ) : (
          <span className="rounded-md bg-white/10 px-2 py-1 text-[11px] text-white/80">Next call</span>
        )}
        <span className="text-[12px] text-white/80">
          {live ? `Started ${minutesSince(u, now) || "<1"} min ago` : phase === "joinable" ? `in ${minutesUntil(u, now)} min` : `in ${fmtIn(u.start - now)}`}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2.5">
        <Avatar name={u.name} size={32} tone="dark" />
        <div>
          <p className="text-[14px] font-semibold">{u.name}</p>
          <p className="text-[12px] text-white/60">
            {isToday(u.start, now) ? "Today" : fmtDayComma(u.start)} · {fmtTime(u.start)} · {typeLabel(u.type)} · {u.duration} min
          </p>
        </div>
      </div>
      <button
        type="button"
        disabled={phase === "scheduled"}
        onClick={() => nav(`/call/${u.id}`)}
        className={cn(
          "mt-4 h-9 w-full rounded-field text-[13px] font-semibold transition-colors",
          live
            ? "bg-[#E5484D] text-white hover:bg-danger"
            : phase === "joinable"
              ? "bg-white text-ink hover:bg-white/90"
              : "cursor-not-allowed bg-white/10 text-white/80",
        )}
      >
        {live ? "Join now" : phase === "joinable" ? "Join call" : `Opens at ${fmtTime(u.start - 10 * 60_000)}`}
      </button>
      <p className="mt-3 text-[11px] text-white/50">
        {live
          ? `${first} is waiting for you.`
          : phase === "joinable"
            ? `Check your camera and mic in the lobby before ${first} joins.`
            : "You can join 10 minutes before the call."}
      </p>
    </div>
  );
}

export function AgentCard() {
  return (
    <button
      type="button"
      onClick={() => toast({ message: "Brand conversations live in Brands & Work", tone: "dark" })}
      className="flex w-full items-center gap-3 rounded-xl border border-line px-4 py-3 text-left hover:bg-surface"
    >
      <Sparkles className="h-4 w-4 shrink-0 text-ink" strokeWidth={1.75} />
      <span className="flex-1 text-[13px] text-ink">Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
      <span className="flex shrink-0 items-center text-[12px] font-semibold text-ink">
        View all <ChevronRight className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}

export function BookingLinkCard({ username }: { username: string }) {
  const link = `creators.app/${username}`;
  return (
    <div className="rounded-xl border border-line p-4">
      <p className="text-[13px] font-semibold text-ink">Your booking link</p>
      <p className="mt-1 text-[12px] leading-[18px] text-muted">
        One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and see who
        they’re booking.
      </p>
      <div className="mt-3 flex h-9 items-center justify-between rounded-field bg-surface-sunken pl-3 pr-1 text-[12px] text-ink">
        {link}
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(`https://${link}`).catch(() => undefined);
            toast({ message: "Booking link copied", tone: "success" });
          }}
          className="flex h-7 items-center gap-1 rounded-md bg-white px-2 text-[11px] font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
        >
          <Copy className="h-3 w-3" /> Copy
        </button>
      </div>
      <button type="button" onClick={() => toast({ message: "Opening your booking page preview", tone: "dark" })} className="mt-2.5 flex items-center gap-1 text-[12px] text-muted hover:text-ink">
        <ExternalLink className="h-3 w-3" /> Preview booking page
      </button>
    </div>
  );
}

export function ManageButton() {
  const nav = useNavigate();
  return (
    <button
      type="button"
      onClick={() => nav(routes.availability)}
      className="flex h-9 items-center gap-2 rounded-field border border-line bg-white px-3 text-[13px] font-semibold text-ink hover:bg-surface"
    >
      <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} /> Manage availability &amp; Pricing
    </button>
  );
}
