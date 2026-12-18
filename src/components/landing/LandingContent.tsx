import { Link } from "react-router-dom";
import { routes } from "@/lib/routes";

/**
 * "Landing Page — Lo-Fi (Dummy)" frame (1440 × 1396).
 * Rendered as the real landing page and, faded, behind every auth card.
 */
export function LandingContent({ interactive = true }: { interactive?: boolean }) {
  const Tag = interactive ? Link : "span";
  return (
    <div className="min-h-[1396px] bg-[#FAFAFA] text-[#333333]">
      <header className="sticky top-0 z-10 bg-[#F5F5F5]">
        <nav className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
          <div className="h-[23px] w-[110px] rounded-[3px] bg-[#C8C8C8]" aria-label="Logo placeholder" />
          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-10 text-[13px] text-[#555] md:flex">
            {["Nav 1", "Nav 2", "Nav 3", "Nav 4"].map((n) => (
              <li key={n} className="cursor-default">
                {n}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            <Tag
              to={routes.auth}
              className="text-[13px] font-medium text-[#222] hover:underline"
            >
              Sign in
            </Tag>
            <Tag
              to={routes.auth}
              className="inline-flex h-8 items-center rounded-[4px] bg-[#222222] px-4 text-[13px] font-medium text-white hover:bg-black"
            >
              Join as a Creator
            </Tag>
          </div>
        </nav>
      </header>

      <main className="mx-auto flex max-w-[1440px] flex-col items-center px-6 pt-[92px] text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#999]">Placeholder eyebrow text</p>
        <h1 className="mt-4 max-w-[560px] text-[44px] font-bold leading-[56px] tracking-[-0.01em] text-[#333]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="mt-4 max-w-[540px] text-[17px] leading-7 text-[#777]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content
          is finalized.
        </p>
        <div className="mt-4 flex items-center gap-2.5">
          <Tag
            to={routes.auth}
            className="inline-flex h-[42px] w-[127px] items-center justify-center rounded-[4px] bg-[#3A3A3A] text-[14px] font-medium text-white hover:bg-[#222]"
          >
            Get Started
          </Tag>
          <button
            type="button"
            tabIndex={interactive ? 0 : -1}
            className="inline-flex h-[42px] w-[127px] items-center justify-center rounded-[4px] border border-[#BDBDBD] bg-white text-[14px] font-medium text-[#333] hover:bg-[#F5F5F5]"
          >
            Learn More
          </button>
        </div>
        <div className="mt-[17px] grid h-[460px] w-full max-w-[1000px] place-items-center bg-[#D9D9D9]">
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C8C8C]">Image placeholder</span>
        </div>
      </main>
    </div>
  );
}
