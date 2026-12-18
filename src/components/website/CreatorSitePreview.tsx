import type { CSSProperties } from "react";
import { BadgeCheck, ChevronDown, ChevronRight, Image as ImageIcon, Pin, Send } from "lucide-react";

interface PreviewProps {
  color: string;
  font: string;
  name: string;
  username: string;
  photo: string | null;
}

const Placeholder = ({ className = "" }: { className?: string }) => (
  <div className={`grid place-items-center bg-[#CFCDC8] text-[#8E8D94] ${className}`}>
    <ImageIcon className="h-3 w-3" strokeWidth={1.75} />
  </div>
);

const HIGHLIGHTS = ["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"];

/**
 * The creator's public site rendered inside the 800×763 "Browser Chrome" frame of 3g.
 * Colour + font come from the customize panel, so changes apply live.
 */
export function CreatorSitePreview({ color, font, name, username, photo }: PreviewProps) {
  const brand = { "--site": color } as CSSProperties;
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
      style={{ ...brand, fontFamily: `"${font}", Inter, system-ui, sans-serif` }}
    >
      {/* window bar */}
      <div className="flex h-[42px] shrink-0 items-center gap-3 border-b border-line bg-[#F1F0EC] px-4 font-inter">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-[7px] w-[7px] rounded-full bg-[#C9C7CF]" />
          ))}
        </div>
        <div className="flex h-[22px] items-center rounded-full bg-white px-3 text-[11px] text-muted">
          creators.app/{username || "aanya"}
        </div>
      </div>

      {/* site nav */}
      <div className="flex h-[41px] shrink-0 items-center justify-between border-b border-[#EFEFEF] px-[21px] text-[10px]">
        <div className="flex gap-4">
          <span className="border-b border-ink pb-0.5 font-medium text-ink">Home</span>
          <span className="text-muted">Exclusive</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-medium text-ink">Log In</span>
          <span className="rounded-[5px] bg-[var(--site)] px-3 py-1.5 font-semibold text-white">Join</span>
          <Send className="h-3 w-3 text-muted" strokeWidth={1.75} />
        </div>
      </div>

      {/* page */}
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="grid grid-cols-[210px_301px_165px] gap-3 py-7 pl-[42px] pr-6">
          {/* profile column */}
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-[#F1F0EC] pb-3">
              <div className="relative">
                <div
                  className="h-[218px] rounded-xl"
                  style={{
                    background:
                      "linear-gradient(180deg,#5d6b8a 0%,#9b8aa0 30%,#e4a38b 58%,#f2c08f 68%,#7b6e72 82%,#3d3a40 100%)",
                  }}
                />
                <div
                  className="absolute -bottom-7 left-1/2 h-14 w-14 -translate-x-1/2 overflow-hidden rounded-full border-2 bg-[#E6E4DE]"
                  style={{ borderColor: color }}
                >
                  {photo ? (
                    <img src={photo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-sm font-semibold text-primary">
                      {initials}
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-9 px-3 text-center">
                <p className="flex items-center justify-center gap-1 text-[13px] font-semibold text-ink">
                  {name}
                  <BadgeCheck className="h-3 w-3 text-muted" strokeWidth={1.75} />
                </p>
                <p className="mt-1.5 text-[8.5px] leading-[12px] text-muted">
                  Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that
                  feels good, one mindful step at a time{" "}
                  <span className="font-semibold" style={{ color }}>
                    see more
                  </span>
                </p>
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  <span className="rounded-[5px] bg-[var(--site)] py-1.5 text-[9px] font-semibold text-white">
                    Send Enquiry
                  </span>
                  <span className="flex items-center justify-center gap-0.5 rounded-[5px] border border-line bg-white py-1.5 text-[9px] font-medium text-ink">
                    Connect <ChevronDown className="h-2.5 w-2.5" />
                  </span>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-[#F1F0EC] p-3">
              <p className="text-[10px] font-semibold text-ink">Highlights</p>
              <div className="mt-2 grid grid-cols-6 gap-1">
                {HIGHLIGHTS.map((h) => (
                  <div key={h} className="flex flex-col items-center gap-1">
                    <span className="bg-checker h-6 w-full rounded" />
                    <span className="text-[6.5px] text-muted">{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* feed column */}
          <div className="min-w-0 text-[9px] text-ink">
            <div className="flex gap-1.5">
              {["All", "Members Only", "Public"].map((c, i) => (
                <span
                  key={c}
                  className={`rounded-full px-2.5 py-1 text-[8px] font-medium ${i === 0 ? "bg-ink text-white" : "border border-line text-ink"}`}
                >
                  {c}
                </span>
              ))}
            </div>
            <p className="mt-2.5 text-[9px] font-semibold">Recent</p>
            <p className="mt-1.5 flex items-center gap-1 text-[7.5px] text-muted">
              <Pin className="h-2 w-2" /> Pinned · 1h ago
            </p>
            <div className="mt-1.5 grid h-[186px] grid-cols-[1.75fr_1fr_1fr] grid-rows-2 gap-[2px] overflow-hidden rounded-lg">
              <Placeholder className="row-span-2" />
              <Placeholder />
              <Placeholder />
              <Placeholder />
              <div className="grid place-items-center bg-[#4A4950] text-[11px] font-semibold text-white">+3</div>
            </div>
            <p className="mt-2 font-medium">Sunday market haul + what’s in my studio bag this week</p>
            <div className="my-3 border-t border-[#EFEFEF]" />
            <p className="text-[7.5px] text-muted">2h ago</p>
            <p className="mt-1.5 leading-[13px]">
              Three things I wish someone told me before my first year of teaching yoga: your body will not look like your
              students’ bodies, rest is a practice not a reward, and the…
            </p>
            <p className="mt-0.5 text-[8px] font-semibold">see more</p>
            <div className="my-3 border-t border-[#EFEFEF]" />
            <p className="text-[7.5px] text-muted">5h ago</p>
            <div className="mt-1.5 grid h-[186px] grid-cols-[1.75fr_1fr] grid-rows-2 gap-[2px] overflow-hidden rounded-lg">
              <Placeholder className="row-span-2" />
              <Placeholder />
              <Placeholder />
            </div>
            <p className="mt-2 font-medium">Studio shoot</p>
            <div className="my-3 border-t border-[#EFEFEF]" />
            <p className="text-[7.5px] text-muted">18h ago</p>
            <div className="mt-1.5 h-24 rounded-lg bg-[#CFCDC8]" />
          </div>

          {/* right rail */}
          <div className="flex flex-col gap-2 text-ink">
            <div
              className="relative h-[156px] overflow-hidden rounded-xl p-3 text-white"
              style={{ background: `linear-gradient(160deg, ${color} 0%, #1E1446 100%)` }}
            >
              <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10" />
              <span className="relative inline-flex items-center gap-1 rounded-full bg-white/20 px-1.5 py-0.5 text-[6px] font-semibold uppercase tracking-wide">
                <span className="h-1 w-1 rounded-full bg-[#FF5A5A]" /> Upcoming event
              </span>
              <p className="relative mt-9 text-[11px] font-semibold leading-[14px]">Live Q&amp;A: Building a Slow Morning Routine</p>
              <p className="relative mt-1 text-[7px] text-white/70">Sun, Jan 12 · 9:00 AM</p>
              <span className="relative mt-2 inline-block rounded-[4px] bg-white px-2 py-1 text-[7px] font-semibold text-ink">
                Set Reminder
              </span>
            </div>
            <div className="flex justify-center gap-1">
              <span className="h-1 w-3 rounded-full bg-ink" />
              <span className="h-1 w-1 rounded-full bg-[#D4D4D8]" />
              <span className="h-1 w-1 rounded-full bg-[#D4D4D8]" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-semibold">Subscriptions</span>
              <span className="flex items-center text-[7px] font-medium">
                View all <ChevronRight className="h-2 w-2" />
              </span>
            </div>
            {[
              { t: "Community", p: "₹199", d: "Community posts & Lives" },
              { t: "Inner Circle", p: "₹599", d: "Everything + 1:1 access" },
            ].map((s) => (
              <div key={s.t} className="rounded-lg bg-[#F1F0EC] p-2.5">
                <p className="text-[8px] font-semibold">{s.t}</p>
                <p className="mt-1 text-[11px] font-semibold">
                  {s.p} <span className="text-[6.5px] font-normal text-muted">/mo</span>
                </p>
                <p className="text-[6.5px] text-muted">{s.d}</p>
                <span className="mt-1.5 block rounded-[4px] bg-[var(--site)] py-1.5 text-center text-[8px] font-semibold text-white">
                  Subscribe
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
