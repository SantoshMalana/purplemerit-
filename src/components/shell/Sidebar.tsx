import { NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ChevronsUpDown,
  Gem,
  Home,
  MessageCircle,
  Wallet,
  Zap,
  CalendarClock,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { Avatar, Popover, toast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import { useAuth } from "@/store/auth";
import { useNavGuard } from "@/lib/navGuard";

type Item = { label: string; icon: typeof Home; to?: string; badge?: number };

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "Overview",
    items: [
      { label: "Home", icon: Home, to: routes.home },
      { label: "Bookings", icon: CalendarDays, to: routes.bookings },
      { label: "Messages", icon: MessageCircle },
      { label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Main",
    items: [
      { label: "Brands & Work", icon: Gem, badge: 3 },
      { label: "DM Automation", icon: Zap },
      { label: "Scheduling Posts", icon: CalendarClock },
    ],
  },
  {
    title: "More",
    items: [
      { label: "Wallet & Earnings", icon: Wallet },
      { label: "Learn & Earn", icon: BookOpen },
    ],
  },
];

const itemCls =
  "flex h-9 w-full items-center gap-2.5 rounded-field border px-2.5 text-[13px] transition-colors";

/** Sidebar — 266px, #F5F6F9, padding 24/20, gap 20, right border Border/Subtle #F0EEEB. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const nav = useNavigate();
  const { profile, email, phone, signOut } = useAuth();
  const [menu, setMenu] = useState(false);
  const name = profile.name || "Aanya Kapoor";
  const username = profile.username || "aanya";

  return (
    <aside className="flex h-full w-[266px] shrink-0 flex-col gap-5 border-r border-[#F0EEEB] bg-[#F5F6F9] px-5 py-6 font-inter">
      <div className="flex items-center gap-2 px-1">
        <span className="h-5 w-5 rounded-[5px] bg-ink" />
        <span className="text-[15px] font-semibold text-ink">Creators.app</span>
      </div>

      <div>
        <p className="px-1 text-[10px] font-medium uppercase tracking-[0.06em] text-muted">Your website</p>
        <button
          type="button"
          onClick={() => useNavGuard.getState().attempt(() => nav(routes.website)) && nav(routes.website)}
          className="mt-2 flex h-11 w-full items-center gap-2 rounded-[10px] border border-line bg-white px-2 text-left transition-colors hover:border-[#C9C7CF]"
        >
          <Avatar name={name} src={profile.photo} size={26} />
          <span className="min-w-0 flex-1 truncate text-[12px] text-ink">creators.app/{username}</span>
          <ChevronRight className="h-3.5 w-3.5 text-muted" />
        </button>
      </div>

      <nav className="flex flex-col gap-5" aria-label="Primary">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="px-1 text-[10px] font-medium uppercase tracking-[0.06em] text-muted">{g.title}</p>
            <ul className="mt-1.5 flex flex-col gap-0.5">
              {g.items.map(({ label, icon: Icon, to, badge }) => (
                <li key={label}>
                  {to ? (
                    <NavLink
                      to={to}
                      end={to === routes.home}
                      onClick={(e) => {
                        // respect unsaved-changes guards (C41)
                        if (!useNavGuard.getState().attempt(() => nav(to))) e.preventDefault();
                        onNavigate?.();
                      }}
                      className={({ isActive }) =>
                        cn(
                          itemCls,
                          isActive
                            ? "border-line bg-white font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                            : "border-transparent text-primary hover:bg-white/70",
                        )
                      }
                    >
                      <Icon className="h-4 w-4 text-muted" strokeWidth={1.75} />
                      {label}
                    </NavLink>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toast({ message: `${label} isn’t part of this prototype yet`, tone: "dark" })}
                      className={cn(itemCls, "border-transparent text-primary hover:bg-white/70")}
                    >
                      <Icon className="h-4 w-4 text-muted" strokeWidth={1.75} />
                      <span className="flex-1 text-left">{label}</span>
                      {badge ? (
                        <span className="grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
                          {badge}
                        </span>
                      ) : null}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative mt-auto">
        <button
          type="button"
          onClick={() => setMenu((v) => !v)}
          className="flex h-12 w-full items-center gap-2 rounded-[10px] border border-line bg-white px-2 text-left"
        >
          <Avatar name={name} src={profile.photo} size={28} tone="dark" className="!bg-ink" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-medium text-ink">{name}</span>
            <span className="block truncate text-[10px] text-muted">{email || (phone ? `+91 ${phone}` : "aanya@example.com")}</span>
          </span>
          <ChevronsUpDown className="h-3.5 w-3.5 text-muted" />
        </button>
        <Popover open={menu} onClose={() => setMenu(false)} className="!bottom-full !top-auto mb-1.5 w-full p-1">
          <button
            type="button"
            onClick={() => {
              signOut();
              nav(routes.landing);
            }}
            className="flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-[13px] text-ink hover:bg-surface-sunken"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} /> Sign out
          </button>
        </Popover>
      </div>
    </aside>
  );
}
