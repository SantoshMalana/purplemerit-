import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { Popover, toast } from "@/components/ui";
import { useBookings } from "@/store/bookings";

/**
 * Reviewer helper (not in Figma): jumps the next call into each timing state
 * so C1 / C48 / C50 / C51 / C51b can be seen without waiting.
 */
export function DemoControls() {
  const [open, setOpen] = useState(false);
  const { shiftNextCall, reset } = useBookings();

  const item = (label: string, fn: () => void) => (
    <button
      type="button"
      onClick={() => {
        fn();
        setOpen(false);
      }}
      className="flex h-9 w-full items-center rounded-md px-2.5 text-left text-[13px] text-ink hover:bg-surface-sunken"
    >
      {label}
    </button>
  );

  return (
    <div className="fixed bottom-4 left-4 z-30 lg:left-[282px]">
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-8 items-center gap-1.5 rounded-full border border-line bg-white/90 px-3 font-inter text-[12px] font-medium text-muted shadow-[0_2px_8px_rgba(0,0,0,0.06)] backdrop-blur hover:text-ink"
        >
          <FlaskConical className="h-3.5 w-3.5" /> Demo
        </button>
        <Popover open={open} onClose={() => setOpen(false)} align="left" className="!bottom-full !top-auto mb-2 w-64 p-1 font-inter">
          <p className="px-2.5 pb-1 pt-2 text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Next call timing</p>
          {item("Starts in 2h 15m (C1)", () => shiftNextCall(135))}
          {item("Starts in 8 min (C48 · C51)", () => shiftNextCall(8))}
          {item("Started 2 min ago (C50 · C51b)", () => shiftNextCall(-2))}
          <div className="my-1 border-t border-line" />
          {item("Reset demo bookings", () => {
            reset();
            toast({ message: "Demo bookings restored", tone: "dark" });
          })}
        </Popover>
      </div>
    </div>
  );
}
