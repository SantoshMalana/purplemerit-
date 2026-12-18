import { useNavigate } from "react-router-dom";
import { ArrowUpRight, CalendarDays, Video } from "lucide-react";
import { routes } from "@/lib/routes";
import { toast } from "@/components/ui";

/** C0 (alt) — Bookings: First-time intro (Hero + Get started). */
export function BookingsIntro() {
  const nav = useNavigate();
  return (
    <div className="flex flex-col gap-5">
      {/* Intro Hero — #18171D, radius 24, padding 52/56, gap 40 */}
      <section className="relative overflow-hidden rounded-[24px] bg-[#18171D] px-7 py-10 text-white sm:px-14 sm:py-[52px]">
        <div aria-hidden className="pointer-events-none absolute -right-24 top-1/2 hidden -translate-y-1/2 md:block">
          {[420, 330, 240].map((s) => (
            <span
              key={s}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
              style={{ width: s, height: s }}
            />
          ))}
        </div>
        <div className="relative flex items-center gap-10">
          <div className="max-w-[560px]">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">Bookings · 1:1 calls</p>
            <h2 className="mt-5 text-[34px] font-semibold leading-[42px] tracking-[-0.01em]">
              Get paid for your time,
              <br />
              and let brands come to you
            </h2>
            <p className="mt-4 text-[15px] leading-6 text-white/70">
              Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and
              approve every request.
            </p>
            <button
              type="button"
              onClick={() => nav(routes.availability)}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-field bg-white px-4 text-[14px] font-semibold text-ink transition-colors hover:bg-white/90"
            >
              Set up bookings <ArrowUpRight className="h-4 w-4" />
            </button>
            <p className="mt-6 text-[12px] text-white/50">Takes about 3 minutes. Nothing goes live until you share your link.</p>
          </div>

          {/* mock request card */}
          <div className="relative ml-auto hidden w-[270px] shrink-0 lg:block">
            <div className="rotate-[-2deg] rounded-2xl bg-white p-4 text-ink shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-surface-sunken text-[10px] font-semibold">P</span>
                  <div>
                    <p className="text-[13px] font-semibold">Priya Sharma</p>
                    <p className="flex items-center gap-1 text-[10px] text-muted">
                      <Video className="h-2.5 w-2.5" /> Video · 30 min · Thu 4:00 PM
                    </p>
                  </div>
                </div>
                <span className="text-[14px] font-semibold">₹1,500</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <span className="grid h-8 place-items-center rounded-lg border border-line text-[12px] font-semibold">Decline</span>
                <span className="grid h-8 place-items-center rounded-lg bg-ink text-[12px] font-semibold text-white">Accept</span>
              </div>
            </div>
            <span className="absolute -bottom-9 right-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-ink shadow-[0_6px_16px_rgba(0,0,0,0.3)]">
              🤝 Nike wants a collab call
            </span>
          </div>
        </div>
      </section>

      {/* Get started — radius 20, border Border/Default */}
      <section className="rounded-[20px] border border-line">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">Get started · 2 steps + 2 s optional</p>
          <p className="flex items-center gap-2 text-[12px] text-muted">
            <span className="flex gap-1">
              <span className="h-1 w-6 rounded-full bg-line" />
              <span className="h-1 w-6 rounded-full bg-line" />
            </span>
            0 of 2 done
          </p>
        </div>
        <div className="grid md:grid-cols-2">
          <div className="border-b border-line p-6 md:border-b-0 md:border-r">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-surface-sunken text-[12px] font-medium text-ink">1</span>
            <p className="mt-3 text-[16px] font-semibold text-ink">Set your hours &amp; prices</p>
            <p className="mt-1.5 text-[14px] text-muted">Pick when people can book you and what each call costs — all on one page.</p>
            <button
              type="button"
              onClick={() => nav(routes.availability)}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-field bg-ink px-3.5 text-[13px] font-semibold text-white hover:bg-ink-soft"
            >
              <CalendarDays className="h-3.5 w-3.5" /> Set hours &amp; prices
            </button>
          </div>
          <div className="p-6">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-surface-sunken text-[12px] font-medium text-ink">2</span>
            <p className="mt-3 flex items-center gap-2 text-[16px] font-semibold text-ink">
              Let AI take brand calls
              <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[11px] font-medium text-muted">Optional</span>
            </p>
            <p className="mt-1.5 text-[14px] text-muted">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
            <button
              type="button"
              onClick={() => toast({ message: "AI agent setup is coming soon", tone: "dark" })}
              className="mt-5 inline-flex h-9 items-center rounded-field border border-line px-3.5 text-[13px] font-semibold text-ink hover:bg-surface"
            >
              Set up later
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
