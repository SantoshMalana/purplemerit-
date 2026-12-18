import { useEffect, useState } from "react";
import { Wallet, X } from "lucide-react";
import { Checkbox, Modal } from "@/components/ui";
import { cn } from "@/lib/cn";
import { fmtDayComma, fmtTime } from "@/lib/time";
import { inr, type CallRequest } from "@/store/bookings";
import { typeLabel } from "./parts";

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
const MAX = 300;

export interface DeclinePayload {
  reason: string;
  message: string;
  sendLink: boolean;
}

/** C36 — Decline · Fan (Modal), 560px. */
export function DeclineModal({
  r,
  onClose,
  onConfirm,
}: {
  r: CallRequest | null;
  onClose: () => void;
  onConfirm: (p: DeclinePayload) => void;
}) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);

  useEffect(() => {
    if (r) {
      setReason(REASONS[0]);
      setMessage("");
      setSendLink(true);
    }
  }, [r]);

  if (!r) return null;
  const first = r.name.split(" ")[0];

  return (
    <Modal open={!!r} onClose={onClose} labelledBy="decline-title" className="w-full max-w-[560px] p-0">
      <div className="p-6 font-inter">
        <div className="flex items-start justify-between">
          <div>
            <h2 id="decline-title" className="text-[18px] font-semibold text-ink">
              Decline {first}’s request?
            </h2>
            <p className="mt-0.5 text-[13px] text-muted">
              {fmtDayComma(r.start)} · {fmtTime(r.start)} · {typeLabel(r.type)} · {r.duration} min · {inr(r.price)}
            </p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-surface-sunken">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-5 text-[13px] font-medium text-ink">Reason</p>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Reason">
          {REASONS.map((x) => (
            <button
              key={x}
              type="button"
              role="radio"
              aria-checked={reason === x}
              onClick={() => setReason(x)}
              className={cn(
                "h-8 rounded-full border px-3.5 text-[13px] transition-colors",
                reason === x ? "border-ink bg-ink font-medium text-white" : "border-line text-ink hover:bg-surface",
              )}
            >
              {x}
            </button>
          ))}
        </div>

        <label className="mt-5 block">
          <span className="text-[13px] font-medium text-ink">
            Message for {first} <span className="font-normal text-muted">(optional)</span>
          </span>
          <span className="mt-0.5 block text-[12px] text-muted">{first} will see this. A short note on why helps.</span>
          <div className="mt-2 rounded-xl border-[1.5px] border-ink p-3 focus-within:border-ink">
            <textarea
              rows={2}
              maxLength={MAX}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
              className="w-full resize-none bg-transparent text-[14px] text-ink outline-none placeholder:text-[#8E8D94]"
            />
            <p className="text-right text-[11px] text-muted">
              {message.length} / {MAX}
            </p>
          </div>
        </label>

        <div className="mt-4">
          <Checkbox
            checked={sendLink}
            onChange={setSendLink}
            label={
              <span>
                <span className="block text-[14px] font-medium text-ink">Send my booking link so {first} can pick another time</span>
                <span className="block text-[12px] text-muted">They’ll see your open times for the next 30 days.</span>
              </span>
            }
          />
        </div>

        <p className="mt-4 flex items-center gap-2 rounded-lg bg-surface-sunken px-3 py-2.5 text-[12px] text-ink">
          <Wallet className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
          {first} gets {inr(r.price)} back automatically. The slot opens up for others.
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-10 rounded-field border border-line px-4 text-[14px] font-semibold text-ink hover:bg-surface">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm({ reason, message, sendLink })}
            className="h-10 rounded-field bg-[#DB4B4B] px-4 text-[14px] font-semibold text-white hover:bg-danger"
          >
            Decline request
          </button>
        </div>
      </div>
    </Modal>
  );
}
