// Tiny helpers that make the frontend-only mock backend feel real:
// simulated network latency + JSON persistence in localStorage.

export const delay = (ms = 700) => new Promise<void>((r) => setTimeout(r, ms));

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — the demo keeps working in memory */
  }
}

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
