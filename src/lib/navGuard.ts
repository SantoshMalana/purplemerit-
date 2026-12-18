import { create } from "zustand";

/**
 * Minimal in-app navigation guard (BrowserRouter has no blocker API).
 * A page with unsaved changes registers `guard`; links that respect it call `attempt(to, go)`.
 */
interface NavGuardState {
  guard: ((proceed: () => void) => boolean) | null;
  setGuard: (g: NavGuardState["guard"]) => void;
  /** Returns true when navigation may continue immediately. */
  attempt: (proceed: () => void) => boolean;
}

export const useNavGuard = create<NavGuardState>((set, get) => ({
  guard: null,
  setGuard: (guard) => set({ guard }),
  attempt: (proceed) => {
    const g = get().guard;
    return g ? g(proceed) : true;
  },
}));
