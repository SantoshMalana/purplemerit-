import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { CreditCard, Image as ImageIcon, Link2 } from "lucide-react";
import { CreatorSitePreview } from "@/components/website/CreatorSitePreview";
import { Spinner, toast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import { delay } from "@/services/mock";
import { useAuth } from "@/store/auth";

const COLORS = [
  { name: "Purple", value: "#592EFF" },
  { name: "Charcoal", value: "#0A0A0A" },
  { name: "Orange", value: "#FF4D00" },
  { name: "Red", value: "#EC271F" },
];
const FONTS = ["Geist", "Figtree", "DM Sans", "Urbanist"];

const BENEFITS = [
  { icon: ImageIcon, text: "Post exclusive content for your subscribers" },
  { icon: CreditCard, text: "Sell memberships & one-off unlocks" },
  { icon: Link2, text: "Replace every other bio link with this one" },
];

/** 3g — Your Website (Preview + Customize). 1440 frame: preview 800×763 @ (48,140), panel 512×574 @ (871,144). */
export default function Website() {
  const nav = useNavigate();
  const { signedIn, profile, website, setWebsite } = useAuth();
  const [color, setColor] = useState(website.color);
  const [font, setFont] = useState(FONTS.includes(website.font) ? website.font : "Geist");
  const [saving, setSaving] = useState(false);

  if (!signedIn) return <Navigate to={routes.auth} replace />;

  const complete = async () => {
    setSaving(true);
    setWebsite({ color, font });
    await delay(800);
    toast({ message: "Your website is live at creators.app/" + (profile.username || "aanya"), tone: "success" });
    nav(routes.bookings);
  };

  return (
    <div className="min-h-full bg-white font-inter">
      <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-10 sm:px-12">
        <header className="text-center">
          <h1 className="text-[30px] font-bold leading-9 text-primary">Here’s your website</h1>
          <p className="mt-2 text-base leading-6 text-muted">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        <div className="mt-10 grid gap-6 xl:grid-cols-[800px_minmax(0,512px)] xl:justify-between">
          <div className="h-[763px] min-w-0 overflow-x-auto">
            <div className="h-full min-w-[800px]">
              <CreatorSitePreview
                color={color}
                font={font}
                name={profile.name || "Maya Chen"}
                username={profile.username}
                photo={profile.photo}
              />
            </div>
          </div>

          <div className="flex flex-col gap-[13px] xl:pt-1">
            {/* Customize Panel — 512×574, radius 16, padding 28, gap 24 */}
            <section className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-7 shadow-[0_4px_16px_rgba(0,0,0,0.06)] xl:h-[574px]">
              <div>
                <h2 className="text-[20px] font-bold leading-6 text-primary">Make it yours</h2>
                <p className="mt-6 text-sm leading-none text-muted">Pick a look for your site. You can change this anytime.</p>
              </div>

              <fieldset>
                <legend className="text-[13px] font-medium text-muted">Color</legend>
                <div className="mt-4 flex gap-4">
                  {COLORS.map((c) => {
                    const active = c.value === color;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        aria-pressed={active}
                        aria-label={c.name}
                        onClick={() => setColor(c.value)}
                        className="flex w-12 flex-col items-center gap-1.5"
                      >
                        <span
                          className={cn(
                            "grid h-11 w-11 place-items-center rounded-full border-2 transition-colors",
                            active ? "border-primary" : "border-transparent hover:border-line",
                          )}
                        >
                          <span className="h-[34px] w-[34px] rounded-full" style={{ background: c.value }} />
                        </span>
                        <span className="text-[11px] text-muted">{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-[13px] font-medium text-muted">Font</legend>
                <div className="mt-4 flex flex-col gap-2.5">
                  {FONTS.map((f) => {
                    const active = f === font;
                    return (
                      <button
                        key={f}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setFont(f)}
                        style={{ fontFamily: `"${f}", Inter, sans-serif` }}
                        className={cn(
                          "flex h-[45px] items-center gap-3 rounded-field bg-surface-base px-3.5 text-left transition-colors",
                          active
                            ? "border-[1.5px] border-primary"
                            : "border border-line hover:border-[#C9C7CF]",
                        )}
                      >
                        <span className="w-6 text-base text-muted">Aa</span>
                        <span className="text-sm text-primary">{f}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </section>

            {/* Frame 4 — benefits, 512×172 */}
            <section className="flex flex-col justify-center gap-[18px] rounded-2xl border border-line bg-white p-7 shadow-[0_4px_16px_rgba(0,0,0,0.06)] xl:h-[172px]">
              {BENEFITS.map(({ icon: Icon, text }) => (
                <p key={text} className="flex items-center gap-3 text-sm text-muted">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  {text}
                </p>
              ))}
            </section>
          </div>
        </div>

        {/* Frame 2 — actions, gap 17 */}
        <div className="mt-[42px] flex flex-col gap-[17px] sm:flex-row">
          <button
            type="button"
            onClick={complete}
            disabled={saving}
            className="inline-flex h-16 items-center justify-center gap-2 rounded-field px-6 font-sans text-base font-semibold text-white transition-[filter] hover:brightness-110 disabled:opacity-80 sm:w-[278px]"
            style={{ background: "#592EFF" }}
          >
            {saving && <Spinner className="h-4 w-4" />}
            Complete Building the Website
          </button>
          <button
            type="button"
            onClick={() => nav(routes.bookings)}
            className="inline-flex h-16 items-center justify-center rounded-field border border-line bg-[#FAFAF8] px-6 font-sans text-base font-semibold text-primary transition-colors hover:bg-[#F2F1EE] sm:w-[217px]"
          >
            Skip to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
