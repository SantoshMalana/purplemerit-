import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

interface CheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "md";
  id?: string;
}

/** Square black checkbox used in the weekly-hours list and modals. */
export function Checkbox({ checked, onChange, label, disabled, className, size = "md", id }: CheckboxProps) {
  const box = size === "md" ? "h-[18px] w-[18px]" : "h-4 w-4";
  return (
    <label
      htmlFor={id}
      className={cn("inline-flex select-none items-center gap-2.5", disabled ? "opacity-50" : "cursor-pointer", className)}
    >
      <span className="relative inline-flex">
        <input
          id={id}
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          className={cn(
            box,
            "grid place-items-center rounded-[4px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ink/30",
            checked ? "border-ink bg-ink text-white" : "border-[#D4D4D8] bg-white",
          )}
        >
          {checked && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
      </span>
      {label}
    </label>
  );
}
