import { ApiError, delay, readJSON, writeJSON } from "./mock";

/**
 * Mock auth API. Demo rules (also listed in the README):
 *  - aanya@example.com is an existing account (password: Creator@123) → password screen
 *  - any other valid email is new → create-password screen
 *  - password "wrong123" (or anything not matching) → "Incorrect password"
 *  - OTP 000000 → "Incorrect code", any other 6 digits verify
 */

const ACCOUNTS_KEY = "ca.accounts";
const SEED: Record<string, string> = { "aanya@example.com": "Creator@123" };

const accounts = () => ({ ...SEED, ...readJSON<Record<string, string>>(ACCOUNTS_KEY, {}) });

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(v: string) {
  return EMAIL_RE.test(v.trim());
}

/** Indian mobile number: 10 digits starting 6-9, with or without +91. */
export function normalizePhone(v: string) {
  let d = v.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  return d;
}
export function isValidPhone(v: string) {
  return /^[6-9]\d{9}$/.test(normalizePhone(v));
}
export function formatPhone(v: string) {
  const d = normalizePhone(v);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`.trim();
}

export async function lookupEmail(email: string) {
  await delay(650);
  return { exists: email.trim().toLowerCase() in accounts() };
}

export async function signInWithPassword(email: string, password: string) {
  await delay(800);
  const stored = accounts()[email.trim().toLowerCase()];
  if (!stored || stored !== password) {
    throw new ApiError("incorrect_password", "Incorrect password. Please try again.");
  }
  return { ok: true };
}

export function passwordStrength(pw: string) {
  const checks = {
    length: pw.length >= 8,
    letter: /[a-zA-Z]/.test(pw),
    number: /\d/.test(pw),
    symbol: /[^a-zA-Z0-9]/.test(pw),
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score, strong: checks.length && checks.letter && checks.number };
}

export async function createAccount(email: string, password: string) {
  await delay(800);
  if (!passwordStrength(password).strong) {
    throw new ApiError("weak_password", "Password is too weak. Use at least 8 characters with letters and numbers.");
  }
  const extra = readJSON<Record<string, string>>(ACCOUNTS_KEY, {});
  extra[email.trim().toLowerCase()] = password;
  writeJSON(ACCOUNTS_KEY, extra);
  return { ok: true };
}

export async function sendResetLink(_email: string) {
  await delay(700);
  return { ok: true };
}

export async function sendOtp(_phone: string) {
  await delay(700);
  return { ok: true, resendIn: 30 };
}

export async function verifyOtp(_phone: string, code: string) {
  await delay(800);
  if (code === "000000" || !/^\d{6}$/.test(code)) {
    throw new ApiError("incorrect_code", "Incorrect code. Please try again.");
  }
  return { ok: true };
}

const TAKEN = ["taken", "admin", "creators", "aanya"];
export async function checkUsername(username: string) {
  await delay(450);
  return { available: !TAKEN.includes(username.trim().toLowerCase()) };
}
