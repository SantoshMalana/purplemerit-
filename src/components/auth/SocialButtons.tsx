import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppleIcon, GoogleIcon, Spinner } from "@/components/ui";
import { routes } from "@/lib/routes";
import { delay } from "@/services/mock";
import { useAuth } from "@/store/auth";

const btn =
  "flex h-[42px] w-full items-center justify-center gap-2.5 rounded-field border border-[#EDEDED] bg-[#FAFAF8] text-base font-medium text-[#1B1A20] transition-colors hover:bg-[#F2F2F0] disabled:opacity-60";

/** "Sign in with Google / Apple" — mocked OAuth: signs in as a new creator and continues onboarding. */
export function SocialButtons() {
  const nav = useNavigate();
  const setEmail = useAuth((s) => s.setEmail);
  const [busy, setBusy] = useState<"google" | "apple" | null>(null);

  const go = async (provider: "google" | "apple") => {
    setBusy(provider);
    await delay(900);
    setEmail(provider === "google" ? "creator@gmail.com" : "creator@icloud.com", true);
    nav(routes.profile);
  };

  return (
    <div className="flex flex-col gap-3">
      <button type="button" className={btn} disabled={!!busy} onClick={() => go("google")}>
        {busy === "google" ? <Spinner className="h-[18px] w-[18px]" /> : <GoogleIcon className="h-[18px] w-[18px]" />}
        Sign in with Google
      </button>
      <button type="button" className={btn} disabled={!!busy} onClick={() => go("apple")}>
        {busy === "apple" ? <Spinner className="h-[18px] w-[18px]" /> : <AppleIcon className="h-[18px] w-[18px]" />}
        Sign in with Apple
      </button>
    </div>
  );
}
