import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

interface OtpInputProps {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  error?: boolean;
  disabled?: boolean;
  onComplete?: (v: string) => void;
}

/** Six 56×56 single-digit boxes (3e). Supports typing, backspace, arrows and paste. */
export function OtpInput({ value, onChange, length = 6, error, disabled, onComplete }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  // empty slots are stored as spaces so positions never shift
  const digits = Array.from({ length }, (_, i) => (value[i] && value[i] !== " " ? value[i] : ""));

  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const setAt = (i: number, d: string) => {
    const next = digits.slice();
    next[i] = d;
    const joined = next.map((c) => c || " ").join("").trimEnd();
    onChange(joined);
    if (d && /^\d+$/.test(joined) && joined.length === length) onComplete?.(joined);
  };

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[i]) setAt(i, "");
      else if (i > 0) {
        setAt(i - 1, "");
        focus(i - 1);
      }
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!text) return;
    e.preventDefault();
    onChange(text);
    focus(text.length);
    if (text.length === length) onComplete?.(text);
  };

  return (
    <div className="flex justify-between gap-2" role="group" aria-label="Verification code">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={error}
          onPaste={onPaste}
          onKeyDown={(e) => onKey(i, e)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const c = e.target.value.replace(/\D/g, "").slice(-1);
            if (!c) return;
            setAt(i, c);
            if (i < length - 1) focus(i + 1);
          }}
          className={cn(
            "h-14 w-14 min-w-0 shrink rounded-field border bg-white text-center text-[20px] font-medium outline-none transition-colors",
            error
              ? "border-danger text-danger focus:border-danger"
              : "border-line text-ink focus:border-ink",
          )}
        />
      ))}
    </div>
  );
}
