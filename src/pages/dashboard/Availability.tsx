import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronDown, Globe, IndianRupee } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { WeeklyHours } from "@/components/availability/WeeklyHours";
import { BarterCard, BookingRules, PricingEditor, UnavailableDays } from "@/components/availability/SidePanels";
import { Modal, Spinner, toast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useNavGuard } from "@/lib/navGuard";
import { routes } from "@/lib/routes";
import { useAuth } from "@/store/auth";
import { useAvailability, type AvailabilityDraft } from "@/store/availability";
import { useBookings } from "@/store/bookings";

const TIMEZONES = ["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Europe/London (GMT)", "America/New_York (EST)", "Asia/Singapore (SGT)"];

type Tab = "availability" | "pricing";

/** C5 / C25 / C26 / C26b / C27 / C40 / C40b / C41 / C42 — Availability & pricing. */
export default function Availability() {
  const nav = useNavigate();
  const { saved, save } = useAvailability();
  const completeSetup = useBookings((s) => s.completeSetup);
  const username = useAuth((s) => s.profile.username || "aanya");
  const [draft, setDraft] = useState<AvailabilityDraft>(() => structuredClone(saved));
  const [tab, setTab] = useState<Tab>("availability");
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState<null | (() => void)>(null);
  const setGuard = useNavGuard((s) => s.setGuard);

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  // C41 — intercept in-app navigation and tab reloads while there are unsaved changes.
  useEffect(() => {
    setGuard((proceed) => {
      if (!dirtyRef.current) return true;
      setPending(() => proceed);
      return false;
    });
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", onUnload);
    return () => {
      setGuard(null);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [setGuard]);

  const doSave = useCallback(async () => {
    setSaving(true); // C40 — "Saving…"
    await new Promise((r) => setTimeout(r, 900));
    save(structuredClone(draft));
    completeSetup();
    setSaving(false);
    toast({ message: "Changes saved · new bookings follow these hours", tone: "success" }); // C40b
  }, [draft, save, completeSetup]);

  const leave = (go: () => void) => {
    if (dirty) setPending(() => go);
    else go();
  };

  const switchTab = (t: Tab) => {
    if (t === tab) return;
    // C42 — switching tabs keeps the draft (both tabs save together), so no prompt is needed.
    setTab(t);
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-[1174px] flex-col gap-5 px-5 pb-24 pt-8 sm:px-9 lg:pt-10">
        <button
          type="button"
          onClick={() => leave(() => nav(routes.bookings))}
          className="flex w-fit items-center gap-1.5 text-[12px] text-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Bookings
        </button>

        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-semibold text-ink">Availability &amp; pricing</h1>
            <p className="mt-1 text-[13px] text-muted">Set when people can book you, and what your calls cost.</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="relative">
              <Globe className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <select
                aria-label="Time zone"
                value={draft.timezone}
                onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}
                className="h-9 appearance-none rounded-field border border-line bg-white pl-8 pr-7 text-[12px] text-ink outline-none focus:border-ink"
              >
                {TIMEZONES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted" />
            </label>
            <button
              type="button"
              disabled={!dirty || saving}
              onClick={doSave}
              className={cn(
                "flex h-9 items-center gap-2 rounded-field px-4 text-[13px] font-semibold transition-colors",
                dirty || saving ? "bg-ink text-white hover:bg-ink-soft" : "bg-disabled text-faint",
              )}
            >
              {saving && <Spinner className="h-3.5 w-3.5" />}
              {saving ? "Saving…" : tab === "pricing" ? "Save pricing" : "Save availability"}
            </button>
          </div>
        </header>

        <div className="inline-flex w-fit rounded-field border border-line p-0.5" role="tablist">
          {(
            [
              { t: "availability", label: "Availability", icon: CalendarDays },
              { t: "pricing", label: "Pricing", icon: IndianRupee },
            ] as const
          ).map(({ t, label, icon: Icon }) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => switchTab(t)}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-[6px] px-3.5 text-[13px] font-medium transition-colors",
                tab === t ? "bg-ink text-white" : "text-muted hover:text-ink",
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          {tab === "availability" ? (
            <WeeklyHours week={draft.week} onChange={(week) => setDraft({ ...draft, week })} />
          ) : (
            <PricingEditor pricing={draft.pricing} onChange={(pricing) => setDraft({ ...draft, pricing })} />
          )}
          <div className="flex flex-col gap-4">
            <UnavailableDays items={draft.unavailable} onChange={(unavailable) => setDraft({ ...draft, unavailable })} />
            <BookingRules rules={draft.rules} onChange={(rules) => setDraft({ ...draft, rules })} />
            <BarterCard />
          </div>
        </div>
      </div>

      {/* booking page pill */}
      <div className="fixed bottom-4 right-4 z-20 flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-3 pr-1.5 font-inter shadow-[0_6px_16px_rgba(0,0,0,0.08)]">
        <Globe className="h-3.5 w-3.5 text-muted" />
        <span className="leading-tight">
          <span className="block text-[10px] text-muted">Your booking page</span>
          <span className="block text-[12px] font-semibold text-ink">creators.app/{username}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(`https://creators.app/${username}`).catch(() => undefined);
            toast({ message: "Booking link copied", tone: "success" });
          }}
          className="h-7 rounded-full px-2.5 text-[12px] font-medium text-ink hover:bg-surface-sunken"
        >
          Copy
        </button>
        <button
          type="button"
          onClick={() => leave(() => nav(routes.website))}
          className="flex h-7 items-center gap-1 rounded-full bg-ink px-2.5 text-[12px] font-semibold text-white"
        >
          <ArrowUpRight className="h-3 w-3" /> Open
        </button>
      </div>

      {/* C41 — unsaved changes */}
      <Modal open={!!pending} onClose={() => setPending(null)} className="max-w-[440px] p-6 font-inter" labelledBy="unsaved-title">
        <h2 id="unsaved-title" className="text-[18px] font-semibold text-ink">
          Save changes to {tab === "pricing" ? "pricing" : "availability"}?
        </h2>
        <p className="mt-1.5 text-[14px] leading-[21px] text-muted">
          You changed your {tab === "pricing" ? "prices" : "weekly hours"}. If you leave now, these changes won’t be saved.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              const go = pending;
              setDraft(structuredClone(saved));
              setPending(null);
              dirtyRef.current = false;
              go?.();
            }}
            className="h-10 rounded-field border border-line text-[14px] font-semibold text-ink hover:bg-surface"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={async () => {
              const go = pending;
              setPending(null);
              await doSave();
              dirtyRef.current = false;
              go?.();
            }}
            className="h-10 rounded-field bg-ink text-[14px] font-semibold text-white hover:bg-ink-soft"
          >
            Save and leave
          </button>
        </div>
        <button type="button" onClick={() => setPending(null)} className="mt-3 w-full text-center text-[13px] font-medium text-ink hover:underline">
          Keep editing
        </button>
      </Modal>
    </AppShell>
  );
}
