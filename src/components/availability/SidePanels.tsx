import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { Modal } from "@/components/ui";
import { cn } from "@/lib/cn";
import { DEFAULT_RULES, type Pricing, type Rules, type Unavailable } from "@/store/availability";

const card = "rounded-2xl border border-line p-5";

function fmtSpan(u: Unavailable) {
  const a = new Date(u.from + "T00:00");
  const b = new Date(u.to + "T00:00");
  const mon = a.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  return { mon, days: a.getTime() === b.getTime() ? `${a.getDate()}` : `${a.getDate()}–${b.getDate()}` };
}

/* --------------------------- unavailable days (C27) ------------------------ */

export function UnavailableDays({ items, onChange }: { items: Unavailable[]; onChange: (u: Unavailable[]) => void }) {
  const [open, setOpen] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [label, setLabel] = useState("");
  const valid = from && to && to >= from;

  return (
    <section className={card}>
      <h3 className="text-[14px] font-semibold text-ink">Unavailable days</h3>
      <p className="mt-1 text-[12px] leading-[18px] text-muted">
        No one can book you on these days. If your AI agent is on, it still takes brand calls.
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((u) => {
          const s = fmtSpan(u);
          return (
            <li key={u.id} className="flex items-center gap-3 rounded-lg bg-surface-sunken px-3 py-2">
              <span className="text-center leading-none">
                <span className="block text-[9px] font-medium text-muted">{s.mon}</span>
                <span className="mt-0.5 block text-[13px] font-semibold text-ink">{s.days}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-ink">{u.label || "Unavailable"}</span>
                <span className="block text-[11px] text-muted">Unavailable all day</span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${u.label}`}
                onClick={() => onChange(items.filter((x) => x.id !== u.id))}
                className="grid h-6 w-6 place-items-center rounded text-muted hover:bg-white hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 h-9 w-full rounded-field border border-line text-[13px] font-semibold text-ink hover:bg-surface"
      >
        Add unavailable days
      </button>

      <Modal open={open} onClose={() => setOpen(false)} className="max-w-[420px] p-6 font-inter" labelledBy="ua-title">
        <h2 id="ua-title" className="text-[18px] font-semibold text-ink">
          Add unavailable days
        </h2>
        <p className="mt-1 text-[13px] text-muted">Fans won’t be able to book you on these dates.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            { l: "From", v: from, set: (v: string) => (setFrom(v), v > to && setTo(v)) },
            { l: "To", v: to, set: setTo },
          ].map((f) => (
            <label key={f.l} className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-muted">{f.l}</span>
              <input
                type="date"
                value={f.v}
                min={f.l === "To" ? from : today}
                onChange={(e) => f.set(e.target.value)}
                className="h-10 rounded-field border border-line px-3 text-[14px] text-ink outline-none focus:border-ink"
              />
            </label>
          ))}
        </div>
        <label className="mt-3 flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-muted">Label (optional)</span>
          <input
            value={label}
            maxLength={40}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Travelling"
            className="h-10 rounded-field border border-line px-3 text-[14px] text-ink outline-none placeholder:text-[#8E8D94] focus:border-ink"
          />
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-field border border-line px-4 text-[14px] font-semibold text-ink hover:bg-surface">
            Cancel
          </button>
          <button
            type="button"
            disabled={!valid}
            onClick={() => {
              onChange([...items, { id: String(Date.now()), from, to, label: label.trim() || "Unavailable" }].sort((a, b) => a.from.localeCompare(b.from)));
              setOpen(false);
              setLabel("");
            }}
            className="h-10 rounded-field bg-ink px-4 text-[14px] font-semibold text-white disabled:opacity-40"
          >
            Add days
          </button>
        </div>
      </Modal>
    </section>
  );
}

/* -------------------------------- booking rules ---------------------------- */

function RuleSelect<T extends number>({
  label,
  value,
  options,
  format,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  format: (v: T) => string;
  onChange: (v: T) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-[13px] text-ink">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(Number(e.target.value) as T)}
          className="h-8 appearance-none rounded-field border border-line bg-white pl-2.5 pr-7 text-[12px] text-ink outline-none focus:border-ink"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {format(o)}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted" />
      </span>
    </label>
  );
}

export function BookingRules({ rules, onChange }: { rules: Rules; onChange: (r: Rules) => void }) {
  return (
    <section className={card}>
      <h3 className="text-[14px] font-semibold text-ink">Booking rules</h3>
      <p className="mt-1 text-[12px] text-muted">Recommended settings — most creators keep these.</p>
      <div className="mt-2">
        <RuleSelect label="Break between calls" value={rules.breakBetween} options={[0, 5, 10, 15, 30]} format={(v) => (v ? `${v} min` : "None")} onChange={(breakBetween) => onChange({ ...rules, breakBetween })} />
        <RuleSelect label="Notice before a booking" value={rules.notice} options={[2, 4, 12, 24, 48]} format={(v) => `${v} hours`} onChange={(notice) => onChange({ ...rules, notice })} />
        <RuleSelect label="Book up to" value={rules.bookUpTo} options={[7, 14, 30, 60, 90]} format={(v) => `${v} days ahead`} onChange={(bookUpTo) => onChange({ ...rules, bookUpTo })} />
      </div>
      <button
        type="button"
        onClick={() => onChange({ ...DEFAULT_RULES })}
        className="mt-2 text-[12px] font-medium text-ink underline-offset-2 hover:underline"
      >
        Reset to recommended
      </button>
    </section>
  );
}

export function BarterCard() {
  return (
    <section className={card}>
      <h3 className="text-[14px] font-semibold text-ink">Barter collaborations</h3>
      <p className="mt-1 text-[12px] leading-[18px] text-muted">
        Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
      </p>
      <p className="mt-3 flex items-center gap-2 text-[12px] font-semibold text-ink">
        <span className="h-1.5 w-1.5 rounded-full bg-ink" /> Available to you — under 10,000 Instagram followers
      </p>
      <p className="mt-3 text-[12px] leading-[18px] text-muted">
        AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.
      </p>
    </section>
  );
}

/* ---------------------------------- pricing -------------------------------- */

export function PricingEditor({ pricing, onChange }: { pricing: Pricing; onChange: (p: Pricing) => void }) {
  const kinds = [
    { k: "video" as const, title: "Video calls", sub: "Face-to-face on Creators.app — fans see you, you see them." },
    { k: "voice" as const, title: "Voice calls", sub: "Audio only. Great for quick Q&As and coaching." },
  ];
  return (
    <section className="rounded-2xl border border-line p-5 sm:p-6">
      <h2 className="text-[16px] font-semibold text-ink">Pricing</h2>
      <p className="mt-1 text-[13px] text-muted">What each call costs. Fans pay upfront — you’re paid when the call ends.</p>
      <div className="mt-4 flex flex-col gap-4">
        {kinds.map(({ k, title, sub }) => {
          const on = pricing.enabled[k];
          return (
            <div key={k} className="rounded-xl border border-line p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[14px] font-semibold text-ink">{title}</p>
                  <p className="mt-0.5 text-[12px] text-muted">{sub}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={`Offer ${title.toLowerCase()}`}
                  onClick={() => onChange({ ...pricing, enabled: { ...pricing.enabled, [k]: !on } })}
                  className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-ink" : "bg-[#D4D4D8]")}
                >
                  <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", on ? "left-[18px]" : "left-0.5")} />
                </button>
              </div>
              <div className={cn("mt-3 grid grid-cols-3 gap-3", !on && "pointer-events-none opacity-40")}>
                {([15, 30, 60] as const).map((min) => (
                  <label key={min} className="flex flex-col gap-1.5">
                    <span className="text-[12px] text-muted">{min} min</span>
                    <span className="flex h-10 items-center rounded-field border border-line px-3 focus-within:border-ink">
                      <span className="text-[13px] text-muted">₹</span>
                      <input
                        inputMode="numeric"
                        value={pricing[k][min]}
                        onChange={(e) => {
                          const v = Number(e.target.value.replace(/\D/g, "").slice(0, 6)) || 0;
                          onChange({ ...pricing, [k]: { ...pricing[k], [min]: v } });
                        }}
                        className="w-full bg-transparent pl-1 text-[14px] text-ink outline-none"
                      />
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
