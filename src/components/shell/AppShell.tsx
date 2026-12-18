import { useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { routes } from "@/lib/routes";
import { useAuth } from "@/store/auth";
import { Sidebar } from "./Sidebar";
import { CallNotifier } from "./CallNotifier";
import { DemoControls } from "./DemoControls";

/** Dashboard frame: fixed 266px sidebar + scrolling main (padding 40/40/48/40, gap 20). */
export function AppShell({ children }: { children: ReactNode }) {
  const signedIn = useAuth((s) => s.signedIn);
  const [open, setOpen] = useState(false);
  if (!signedIn) return <Navigate to={routes.auth} replace />;

  return (
    <div className="flex h-full bg-white font-inter">
      <div className="hidden h-full lg:block">
        <Sidebar />
      </div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-black/30" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 animate-slide-in [animation-direction:reverse]">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center gap-3 border-b border-line px-4 lg:hidden">
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="text-sm font-semibold">Creators.app</span>
        </div>
        <main className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
      <CallNotifier />
      <DemoControls />
    </div>
  );
}
