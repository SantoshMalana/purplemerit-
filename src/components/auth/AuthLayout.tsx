import type { ReactNode } from "react";
import { LandingContent } from "@/components/landing/LandingContent";
import { cn } from "@/lib/cn";

/**
 * Every 3x frame shows the lo-fi landing page faded behind a centred 560px card.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-full overflow-hidden">
      <div aria-hidden className="pointer-events-none fixed inset-0 select-none overflow-hidden">
        <div className="blur-[1.5px]">
          <LandingContent interactive={false} />
        </div>
        <div className="absolute inset-0 bg-white/[0.72]" />
      </div>
      <div className="relative flex min-h-screen items-center justify-center px-4 py-10">{children}</div>
    </div>
  );
}

export function AuthCard({ children, className, width = 560 }: { children: ReactNode; className?: string; width?: number }) {
  return (
    <section
      style={{ maxWidth: width }}
      className={cn(
        "w-full animate-fade-in rounded-card border border-[#EBEBEB] bg-white px-6 py-10 shadow-card sm:px-12 sm:py-12",
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Full-bleed divider + social area at the bottom of the card. */
export function AuthCardFooter({ children }: { children: ReactNode }) {
  return <div className="-mx-6 mt-8 border-t border-[#EBEBEB] px-6 pt-8 sm:-mx-12 sm:px-12">{children}</div>;
}

export function LogoMark({ size = 72 }: { size?: number }) {
  return <div className="bg-checker mx-auto rounded-full" style={{ width: size, height: size }} aria-label="Creators.app logo" />;
}

export function AuthHeader({ title, subtitle, logo = true }: { title: ReactNode; subtitle?: ReactNode; logo?: boolean }) {
  return (
    <header className="text-center">
      {logo && <LogoMark />}
      <h1 className={cn("text-[20px] font-semibold leading-6 text-[#1B1A20]", logo && "mt-6")}>{title}</h1>
      {subtitle && <p className="mt-2 text-base leading-6 text-[#545456]">{subtitle}</p>}
    </header>
  );
}
