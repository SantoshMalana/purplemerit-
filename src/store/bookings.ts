import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CallType = "video" | "voice";

export interface CallRequest {
  id: string;
  name: string;
  handle: string;
  context: string; // "First-time booking" / "Booked 2 calls before"
  type: CallType;
  duration: number; // minutes
  price: number;
  start: number; // epoch ms
  respondInH: number;
  conflict?: boolean;
  message: string;
  fanSince: string;
}

export interface UpcomingCall {
  id: string;
  name: string;
  type: CallType;
  duration: number;
  price: number;
  start: number;
}

interface Declined {
  request: CallRequest;
  index: number;
}

interface BookingsState {
  setupDone: boolean;
  requests: CallRequest[];
  upcoming: UpcomingCall[];
  lastDeclined: Declined | null;
  seededAt: number;
  seed: (force?: boolean) => void;
  completeSetup: () => void;
  accept: (id: string) => CallRequest | undefined;
  decline: (id: string) => CallRequest | undefined;
  undoDecline: () => void;
  cancelUpcoming: (id: string) => void;
  /** Demo helper: moves the next upcoming call so it starts `minutesFromNow` from now. */
  shiftNextCall: (minutesFromNow: number) => void;
  reset: () => void;
}

const MIN = 60_000;
const HOUR = 60 * MIN;

/** Rounds to the next quarter hour so demo times look like real slots. */
const slot = (ms: number) => Math.round(ms / (15 * MIN)) * 15 * MIN;

function seedData(now = Date.now()) {
  const day = 24 * HOUR;
  const requests: CallRequest[] = [
    {
      id: "r1",
      name: "Priya Sharma",
      handle: "@priya.wellness",
      context: "First-time booking",
      type: "video",
      duration: 30,
      price: 1500,
      start: slot(now + 3 * day + 2 * HOUR),
      respondInH: 22,
      conflict: true,
      message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
      fanSince: "Aug 2026",
    },
    {
      id: "r2",
      name: "Rohan Mehta",
      handle: "@rohan.lifts",
      context: "Booked 2 calls before",
      type: "voice",
      duration: 15,
      price: 800,
      start: slot(now + 4 * day - 3 * HOUR),
      respondInH: 40,
      message: "Quick fitness Q&A, following up on your last reel.",
      fanSince: "Mar 2026",
    },
  ];
  const upcoming: UpcomingCall[] = [
    { id: "u1", name: "Kabir Singh", type: "video", duration: 30, price: 1500, start: slot(now + 2 * HOUR + 15 * MIN) },
    { id: "u2", name: "Ananya Rao", type: "voice", duration: 15, price: 800, start: slot(now + 2 * day + 4 * HOUR) },
    { id: "u3", name: "Meera Iyer", type: "video", duration: 30, price: 1500, start: slot(now + 5 * day) },
  ];
  return { requests, upcoming };
}

export const useBookings = create<BookingsState>()(
  persist(
    (set, get) => ({
      setupDone: false,
      requests: [],
      upcoming: [],
      lastDeclined: null,
      seededAt: 0,
      seed: (force) => {
        // Re-seed when empty or when the demo data has gone stale (all calls in the past).
        const s = get();
        const stale = s.upcoming.length > 0 && s.upcoming.every((u) => u.start < Date.now() - HOUR);
        if (force || s.seededAt === 0 || stale) set({ ...seedData(), seededAt: Date.now(), lastDeclined: null });
      },
      completeSetup: () => {
        set({ setupDone: true });
        get().seed();
      },
      accept: (id) => {
        const r = get().requests.find((x) => x.id === id);
        if (!r) return;
        set((s) => ({
          requests: s.requests.filter((x) => x.id !== id),
          upcoming: [...s.upcoming, { id: r.id, name: r.name, type: r.type, duration: r.duration, price: r.price, start: r.start }].sort(
            (a, b) => a.start - b.start,
          ),
        }));
        return r;
      },
      decline: (id) => {
        const s = get();
        const index = s.requests.findIndex((x) => x.id === id);
        if (index < 0) return;
        const request = s.requests[index];
        set({ requests: s.requests.filter((x) => x.id !== id), lastDeclined: { request, index } });
        return request;
      },
      undoDecline: () => {
        const d = get().lastDeclined;
        if (!d) return;
        set((s) => {
          const next = s.requests.slice();
          next.splice(d.index, 0, d.request);
          return { requests: next, lastDeclined: null };
        });
      },
      cancelUpcoming: (id) => set((s) => ({ upcoming: s.upcoming.filter((u) => u.id !== id) })),
      shiftNextCall: (minutesFromNow) =>
        set((s) => {
          const now = Date.now();
          const live = s.upcoming.filter((u) => u.start + u.duration * MIN > now).sort((a, b) => a.start - b.start);
          const target = live[0] ?? s.upcoming[0];
          if (!target) return {};
          const start = now + minutesFromNow * MIN;
          return { upcoming: s.upcoming.map((u) => (u.id === target.id ? { ...u, start } : u)).sort((a, b) => a.start - b.start) };
        }),
      reset: () => set({ ...seedData(), seededAt: Date.now(), lastDeclined: null }),
    }),
    { name: "ca.bookings" },
  ),
);

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
