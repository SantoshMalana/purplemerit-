// Single source of truth for every screen in the Figma file.
export const routes = {
  landing: "/",
  // 01 — Creator Registration & Login
  auth: "/auth", // 3a (email) / 3a via phone
  password: "/auth/password", // 3b existing account
  createPassword: "/auth/create-password", // 3c new account
  forgot: "/auth/reset", // 3b-recovery-1
  checkInbox: "/auth/check-inbox", // 3b-recovery-2
  otp: "/auth/verify", // 3e
  profile: "/onboarding/profile", // 3f
  website: "/onboarding/website", // 3g
  // Bookings
  home: "/home", // C51 / C51b host page
  bookings: "/bookings", // C0 / C1
  availability: "/bookings/availability", // C5…C42
} as const;
