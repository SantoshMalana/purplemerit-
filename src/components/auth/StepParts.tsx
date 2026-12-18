import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { routes } from "@/lib/routes";

/** "Back Row" — small arrow at the top-left of 3b / 3c / recovery cards. */
export function BackRow({ to, onClick }: { to?: string; onClick?: () => void }) {
  const nav = useNavigate();
  return (
    <div className="flex">
      <button
        type="button"
        aria-label="Go back"
        onClick={onClick ?? (() => (to ? nav(to) : nav(-1)))}
        className="-m-1.5 grid h-8 w-8 place-items-center rounded-md text-muted transition-colors hover:bg-surface-sunken hover:text-ink"
      >
        <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
      </button>
    </div>
  );
}

/** "Email Chip" — Surface/Base #F1F0EC, 56px, radius 8, padding 0 16, space-between. */
export function EmailChip({ value, editTo = routes.auth }: { value: string; editTo?: string }) {
  const nav = useNavigate();
  return (
    <div className="flex h-14 items-center justify-between gap-3 rounded-field bg-surface-base px-4">
      <span className="min-w-0 truncate text-base leading-6 text-ink">{value}</span>
      <button
        type="button"
        onClick={() => nav(editTo)}
        className="shrink-0 text-base font-semibold leading-6 text-ink underline-offset-2 hover:underline"
      >
        Edit
      </button>
    </div>
  );
}

/** "Heading Group" — Subheading 20/28 medium + Body 16/24 secondary, left aligned. */
export function StepHeading({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div>
      <h1 className="text-[20px] font-medium leading-7 text-primary">{title}</h1>
      {children && <p className="mt-1 text-base leading-6 text-muted">{children}</p>}
    </div>
  );
}
