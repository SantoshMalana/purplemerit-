import { useEffect } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Video, Wallet, X } from "lucide-react";
import { Avatar } from "@/components/ui";
import { fmtDayComma, fmtRange } from "@/lib/time";
import { inr, type CallRequest } from "@/store/bookings";
import { RespondPill, TypeIcon, typeLabel } from "./parts";

/** C23 — View details · Fan request (500px side panel over a dimmed page). */
export function RequestPanel({
  r,
  onClose,
  onAccept,
  onDecline,
}: {
  r: CallRequest | null;
  onClose: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  useEffect(() => {
    if (!r) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [r, onClose]);

  if (!r) return null;
  const first = r.name.split(" ")[0];

  const Row = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => (
    <div className="flex gap-3">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md bg-surface-sunken text-muted">{icon}</span>
      <div>
        <p className="text-[11px] text-muted">{label}</p>
        {children}
      </div>
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-40 font-inter">
      <div className="absolute inset-0 animate-fade-in bg-[#18171D]/20" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${r.name}'s request`}
        className="absolute inset-y-0 right-0 flex w-full max-w-[500px] animate-slide-in flex-col bg-white shadow-panel"
      >
        <header className="flex items-start gap-3 border-b border-line px-6 pb-5 pt-6">
          <Avatar name={r.name} size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-[18px] font-semibold text-ink">{r.name}</p>
            <p className="text-[13px] text-muted">
              {r.handle} · Fan since {r.fanSince}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="inline-flex h-[22px] items-center rounded-full bg-surface-sunken px-2 text-[11px] font-medium text-ink">
                {r.context}
              </span>
              <RespondPill hours={r.respondInH} />
            </div>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-surface-sunken hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <Row icon={<TypeIcon type={r.type} />} label="Call">
            <p className="text-[14px] font-semibold text-ink">
              {typeLabel(r.type)} call · {r.duration} min
            </p>
          </Row>
          <Row icon={<CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} />} label="When">
            <p className="text-[14px] font-semibold text-ink">
              {fmtDayComma(r.start)} · {fmtRange(r.start, r.duration)} IST
            </p>
            {r.conflict && (
              <p className="mt-0.5 text-[12px] text-muted">1 other request for this time — the first one you accept gets the slot</p>
            )}
          </Row>
          <Row icon={<Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />} label="Payment">
            <p className="text-[14px] font-semibold text-ink">{inr(r.price)} paid</p>
            <p className="mt-0.5 text-[12px] leading-[18px] text-muted">
              Held safely until you accept. Refunded to {first} automatically if you decline.
            </p>
          </Row>
          <div className="rounded-xl bg-surface-sunken p-4">
            <p className="text-[12px] font-medium text-muted">Message from {first}</p>
            <p className="mt-1.5 text-[14px] leading-[21px] text-ink">“{r.message}”</p>
          </div>
          <p className="flex items-center gap-1.5 text-[12px] text-muted">
            <Video className="h-3.5 w-3.5" strokeWidth={1.75} /> The call link is shared with {first} once you accept.
          </p>
        </div>

        <footer className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button
            type="button"
            onClick={onDecline}
            className="h-9 rounded-field border border-danger-line bg-white px-4 text-[13px] font-semibold text-danger hover:bg-danger-soft"
          >
            Decline
          </button>
          <button type="button" onClick={onAccept} className="h-9 rounded-field bg-ink px-4 text-[13px] font-semibold text-white hover:bg-ink-soft">
            Accept
          </button>
        </footer>
      </aside>
    </div>,
    document.body,
  );
}
