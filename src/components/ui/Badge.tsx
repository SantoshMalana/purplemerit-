import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "warn" | "success" | "danger" | "dark" | "brand" | "live";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-sunken text-muted",
  warn: "bg-warn-soft text-warn",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  dark: "bg-white/10 text-white/80",
  brand: "bg-brand-soft text-brand",
  live: "bg-danger-soft text-danger",
};

export function Badge({ tone = "neutral", children, className, icon }: { tone?: Tone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1 whitespace-nowrap rounded-full px-2 text-[11px] font-medium leading-none",
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
