import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, X } from "lucide-react";
import { create } from "zustand";
import { cn } from "@/lib/cn";

export interface ToastItem {
  id: number;
  message: string;
  tone?: "success" | "dark";
  action?: { label: string; onClick: () => void };
  duration?: number;
}

interface ToastState {
  toasts: ToastItem[];
  show: (t: Omit<ToastItem, "id">) => number;
  dismiss: (id: number) => void;
}

let seq = 1;
export const useToast = create<ToastState>((set) => ({
  toasts: [],
  show: (t) => {
    const id = seq++;
    set((s) => ({ toasts: [...s.toasts.filter((x) => x.message !== t.message), { id, ...t }] }));
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (t: Omit<ToastItem, "id">) => useToast.getState().show(t);

function ToastView({ item }: { item: ToastItem }) {
  const dismiss = useToast((s) => s.dismiss);
  useEffect(() => {
    const timer = setTimeout(() => dismiss(item.id), item.duration ?? 5000);
    return () => clearTimeout(timer);
  }, [item.id, item.duration, dismiss]);

  const success = (item.tone ?? "success") === "success";
  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto flex items-center gap-2 rounded-full py-2 pl-3 pr-2 text-[13px] font-medium text-white shadow-pop",
        success ? "bg-success-toast" : "bg-ink",
      )}
    >
      <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
      <span>{item.message}</span>
      {item.action && (
        <button
          className="ml-1 rounded-full px-2 py-0.5 font-semibold underline underline-offset-2 hover:bg-white/10"
          onClick={() => {
            item.action!.onClick();
            dismiss(item.id);
          }}
        >
          {item.action.label}
        </button>
      )}
      <button aria-label="Dismiss" className="rounded-full p-1 hover:bg-white/10" onClick={() => dismiss(item.id)}>
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/** Mount once at the app root; toasts stack bottom-centre like the Figma "Request declined" nudge. */
export function Toaster() {
  const toasts = useToast((s) => s.toasts);
  return createPortal(
    <div className="pointer-events-none fixed bottom-8 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="animate-toast-in">
          <ToastView item={t} />
        </div>
      ))}
    </div>,
    document.body,
  );
}
