import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Plus, ShieldCheck, X } from "lucide-react";
import { Checkbox, Popover } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  DAYS,
  SLOTS,
  dayName,
  fmtMin,
  fmtRangeMin,
  overlaps,
  sameRanges,
  type DayHours,
  type DayKey,
  type Range,
} from "@/store/availability";

/* ------------------------------- time select ------------------------------ */

function TimeSelect({
  value,
  onChange,
  disabledFn,
  min = 0,
  label,
}: {
  value: number;
  onChange: (m: number) => void;
  disabledFn: (m: number) => boolean;
  min?: number;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>("[data-selected]")?.scrollIntoView({ block: "center" });
  }, [open]);
  const options = [...SLOTS, 1440].filter((m) => m >= min);
  return (
    <div className="relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-9 items-center gap-1.5 rounded-field border bg-white px-2.5 text-[13px] text-ink",
          open ? "border-[1.5px] border-ink" : "border-line hover:border-[#C9C7CF]",
        )}
      >
        {fmtMin(value)} <ChevronDown className="h-3 w-3 text-muted" />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} align="left" className="w-48 p-1">
        <div ref={listRef} role="listbox" className="scrollbar-thin max-h-56 overflow-y-auto">
          {options.map((m) => {
            const disabled = disabledFn(m);
            const selected = m === value;
            return (
              <button
                key={m}
                type="button"
                role="option"
                aria-selected={selected}
                data-selected={selected || undefined}
                disabled={disabled}
                onClick={() => {
                  onChange(m);
                  setOpen(false);
                }}
                className={cn(
                  "flex h-8 w-full items-center justify-between rounded-md px-2.5 text-[13px]",
                  disabled ? "cursor-not-allowed text-faint" : "text-ink hover:bg-surface-sunken",
                  selected && "bg-surface-sunken font-medium",
                )}
              >
                {fmtMin(m)}
                {disabled ? <span className="text-[10px]">In use</span> : selected ? <Check className="h-3.5 w-3.5" /> : null}
              </button>
            );
          })}
        </div>
        <p className="border-t border-line px-2.5 pb-1.5 pt-2 text-[11px] leading-4 text-muted">Times already in your hours are greyed out.</p>
      </Popover>
    </div>
  );
}

/* ------------------------------ range editor ------------------------------ */

function RangeEditor({
  initial,
  others,
  onSave,
  onCancel,
}: {
  initial: Range;
  others: Range[];
  onSave: (r: Range) => void;
  onCancel: () => void;
}) {
  const [r, setR] = useState(initial);
  const inUse = (m: number) => others.some((o) => m >= o.start && m < o.end);
  const valid = r.end > r.start && !others.some((o) => overlaps(o, r));
  return (
    <div className="flex items-center gap-1.5">
      <TimeSelect
        label="Start time"
        value={r.start}
        onChange={(start) => setR((x) => ({ start, end: Math.max(x.end, start + 30) }))}
        disabledFn={(m) => m >= 1440 || inUse(m)}
      />
      <span className="text-muted">–</span>
      <TimeSelect
        label="End time"
        value={r.end}
        min={r.start + 30}
        onChange={(end) => setR((x) => ({ ...x, end }))}
        disabledFn={(m) => others.some((o) => overlaps(o, { start: r.start, end: m }))}
      />
      <button
        type="button"
        aria-label="Save hours"
        disabled={!valid}
        onClick={() => onSave(r)}
        className="grid h-8 w-8 place-items-center rounded-field bg-ink text-white disabled:opacity-40"
      >
        <Check className="h-4 w-4" />
      </button>
      <button type="button" aria-label="Cancel" onClick={onCancel} className="grid h-8 w-8 place-items-center rounded-field text-muted hover:bg-surface-sunken">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ------------------------------- copy popover ----------------------------- */

function CopyPopover({
  from,
  week,
  onCopy,
  onClose,
}: {
  from: DayKey;
  week: Record<DayKey, DayHours>;
  onCopy: (targets: DayKey[]) => void;
  onClose: () => void;
}) {
  const src = week[from];
  const others = DAYS.filter((d) => d !== from);
  const isSame = (d: DayKey) => week[d].enabled && sameRanges(week[d].ranges, src.ranges);
  const [picked, setPicked] = useState<DayKey[]>(() => others.filter((d) => !isSame(d) && week[d].enabled));
  const same = others.filter(isSame);

  return (
    <div className="w-72 p-4">
      <p className="text-[14px] font-semibold text-ink">Copy {dayName(from)}’s hours to</p>
      <p className="mt-0.5 text-[12px] text-muted">{src.ranges.map(fmtRangeMin).join(", ")}</p>
      {same.length > 0 && same.length === others.filter((d) => week[d].enabled).length && (
        <p className="mt-3 rounded-lg bg-surface-sunken px-3 py-2 text-[12px] leading-[18px] text-ink">
          {same.map((d) => dayName(d).slice(0, 3)).join(", ")} already have these hours — nothing to copy there.
        </p>
      )}
      <ul className="mt-3 flex flex-col gap-2.5">
        {others.map((d) => {
          const s = isSame(d);
          return (
            <li key={d} className="flex items-center justify-between">
              <Checkbox
                size="sm"
                checked={s || picked.includes(d)}
                disabled={s}
                onChange={(v) => setPicked((p) => (v ? [...p, d] : p.filter((x) => x !== d)))}
                label={<span className="text-[13px] text-ink">{dayName(d)}</span>}
              />
              <span className="text-[11px] text-muted">{s ? "Same hours" : !week[d].enabled ? "Turns it on" : ""}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-muted">Replaces the hours on the days you pick.</p>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="h-8 rounded-field border border-line px-3 text-[12px] font-semibold text-ink hover:bg-surface">
          Cancel
        </button>
        <button
          type="button"
          disabled={picked.length === 0}
          onClick={() => onCopy(picked)}
          className="h-8 rounded-field bg-ink px-3 text-[12px] font-semibold text-white disabled:opacity-40"
        >
          {picked.length === 1 ? `Copy to ${dayName(picked[0])}` : `Copy to ${picked.length} days`}
        </button>
      </div>
    </div>
  );
}

/* --------------------------------- weekly --------------------------------- */

export function WeeklyHours({
  week,
  onChange,
}: {
  week: Record<DayKey, DayHours>;
  onChange: (w: Record<DayKey, DayHours>) => void;
}) {
  const [editing, setEditing] = useState<{ day: DayKey; index: number | "new" } | null>(null);
  const [copying, setCopying] = useState<DayKey | null>(null);

  const setDay = (d: DayKey, v: DayHours) => onChange({ ...week, [d]: v });
  const sort = (rs: Range[]) => rs.slice().sort((a, b) => a.start - b.start);

  const nextFree = (rs: Range[]): Range => {
    const sorted = sort(rs);
    const last = sorted[sorted.length - 1];
    const start = last ? Math.min(last.end + 60, 1380) : 600;
    return { start, end: Math.min(start + 120, 1440) };
  };

  return (
    <section className="rounded-2xl border border-line p-5 sm:p-6">
      <h2 className="text-[16px] font-semibold text-ink">Weekly hours</h2>
      <p className="mt-1 text-[13px] leading-5 text-muted">
        Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI
        agent’s hours while it’s on.
      </p>

      <ul className="mt-4 divide-y divide-line">
        {DAYS.map((d) => {
          const day = week[d];
          return (
            <li key={d} className="flex items-start gap-3 py-3">
              <div className="flex h-9 w-[124px] shrink-0 items-center">
                <Checkbox
                  checked={day.enabled}
                  onChange={(v) =>
                    setDay(d, { enabled: v, ranges: v && day.ranges.length === 0 ? [{ start: 600, end: 1080 }] : day.ranges })
                  }
                  label={<span className={cn("text-[14px] font-medium", day.enabled ? "text-ink" : "text-muted")}>{dayName(d)}</span>}
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                {!day.enabled ? (
                  <span className="flex h-9 items-center text-[13px] text-muted">Unavailable</span>
                ) : (
                  <>
                    {day.ranges.map((r, i) =>
                      editing?.day === d && editing.index === i ? (
                        <RangeEditor
                          key={i}
                          initial={r}
                          others={day.ranges.filter((_, j) => j !== i)}
                          onCancel={() => setEditing(null)}
                          onSave={(nr) => {
                            setDay(d, { ...day, ranges: sort(day.ranges.map((x, j) => (j === i ? nr : x))) });
                            setEditing(null);
                          }}
                        />
                      ) : (
                        <span key={i} className="group inline-flex h-9 items-center rounded-field border border-line bg-white">
                          <button type="button" onClick={() => setEditing({ day: d, index: i })} className="h-full px-2.5 text-[13px] text-ink">
                            {fmtRangeMin(r)}
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${fmtRangeMin(r)}`}
                            onClick={() => {
                              const ranges = day.ranges.filter((_, j) => j !== i);
                              setDay(d, { enabled: ranges.length > 0, ranges });
                            }}
                            className="hidden h-full pr-2 text-muted hover:text-danger group-hover:block"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ),
                    )}
                    {editing?.day === d && editing.index === "new" ? (
                      <RangeEditor
                        initial={nextFree(day.ranges)}
                        others={day.ranges}
                        onCancel={() => setEditing(null)}
                        onSave={(nr) => {
                          setDay(d, { ...day, ranges: sort([...day.ranges, nr]) });
                          setEditing(null);
                        }}
                      />
                    ) : (
                      <button
                        type="button"
                        aria-label={`Add hours on ${dayName(d)}`}
                        onClick={() => setEditing({ day: d, index: "new" })}
                        className="grid h-7 w-7 place-items-center rounded-md border border-line text-ink hover:bg-surface"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  disabled={!day.enabled}
                  onClick={() => setCopying(copying === d ? null : d)}
                  className="h-9 px-1 text-[12px] text-muted hover:text-ink disabled:opacity-50"
                >
                  Copy
                </button>
                <Popover open={copying === d} onClose={() => setCopying(null)}>
                  <CopyPopover
                    from={d}
                    week={week}
                    onClose={() => setCopying(null)}
                    onCopy={(targets) => {
                      const next = { ...week };
                      targets.forEach((t) => (next[t] = { enabled: true, ranges: day.ranges.map((r) => ({ ...r })) }));
                      onChange(next);
                      setCopying(null);
                    }}
                  />
                </Popover>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 flex gap-2 rounded-lg bg-surface-sunken px-3 py-2.5 text-[12px] leading-[18px] text-ink">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
        Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval,
        and unanswered requests expire after 48h or 2h before the call.
      </p>
    </section>
  );
}
