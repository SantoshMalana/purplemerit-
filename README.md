# Creators.app — Login & Bookings flows

A pixel-focused React implementation of the PurpleMerit Figma assignment: creator **registration / login** (screens 3a–3g with every fallback state) and the **Bookings** product (C0–C51b, availability & pricing).

- **Live demo:** https://purplemerit-one.vercel.app
- **Figma:** https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm test           # flow tests (Vitest + Testing Library)
```

## Demo script (for reviewers)

Everything runs in the browser with a mocked API (simulated latency, data saved in `localStorage`).

| To see | Do this |
| --- | --- |
| **3a** sign-in + invalid email | Open `/auth`, type `abc`, press *Continue with Email* |
| **3b** existing account | Email `aanya@example.com` → password `Creator@123` |
| Incorrect password | Any other password on 3b |
| **Reset password** (recovery 1 → 2) | *Forgot password?* on 3b → *Send Reset Link* → resend timer |
| **3c** new account + weak password | Any other email → type `weak123` and leave the field |
| **3e** OTP + incorrect code | *Use Mobile Number* → any 10-digit number → code `000000` (any other 6 digits verify) |
| **3f** profile, crop, errors | Upload a PNG/JPG to open the crop modal · file > 5 MB → “too large” · non-image → unsupported · a file whose name contains `fail` → *Upload failed* · *Continue* without a photo → “A profile photo is required” · username `taken` (or `admin`) → suggestions |
| **3g** website preview | Pick colour / font — the preview updates live |
| **C0** first-time bookings intro | Any **new** account lands here after onboarding |
| **C1** bookings landing | Sign in as `aanya@example.com` (demo requests are seeded) |
| **C23 / C36 / C32 / C49** | *View details* (side panel) · *Decline* (modal) → toast with *Undo* · `···` on an upcoming call → cancel |
| **C48 / C50 / C51 / C51b** | Use the **Demo** pill (bottom-left of the dashboard) to move the next call to “8 min away” or “started 2 min ago”. Bookings shows the inline states; Home (or any other page) shows the floating notification |
| **C5 – C42** availability & pricing | *Manage availability & Pricing* → edit hours (`+`, click a range to edit, *Copy*), add unavailable days, change rules → *Save* (Saving… → toast). Try leaving with unsaved changes |

## Screen map

| Figma frame | Route / component |
| --- | --- |
| Landing (lo-fi) | `/` · `components/landing/LandingContent.tsx` |
| 3a ACC-001 / ACC-001a, invalid email | `/auth` · `pages/auth/SignIn.tsx` |
| 3b, incorrect password | `/auth/password` · `pages/auth/Password.tsx` |
| 3b-recovery-1 / -2 | `/auth/reset`, `/auth/check-inbox` |
| 3c, weak password | `/auth/create-password` |
| 3e ACC-004, incorrect code | `/auth/verify` · `components/auth/OtpInput.tsx` |
| 3f PRO-001 / PRO-002, crop, upload errors, username taken | `/onboarding/profile` · `components/profile/CropCard.tsx` |
| 3g | `/onboarding/website` · `components/website/CreatorSitePreview.tsx` |
| C0, C1, C23, C32, C36, C48, C49, C50 | `/bookings` · `components/bookings/*` |
| C51, C51b | `/home` (any dashboard page) · `components/shell/CallNotifier.tsx` |
| C5, C25, C26, C26b, C27, C40, C40b, C41, C42 | `/bookings/availability` · `components/availability/*` |

## How the design was matched

The main frames are flattened images, so measurements were taken at 100 % zoom and colours sampled from pixels. The fallback / error frames and 3g still contain live layers, which gave the real tokens:

- **Font:** Geist (`Font/Family`), Inter for the profile card, 3g and dashboard copy (as in the layers)
- **Colours:** Text/Primary `#353241`, Text/Secondary `#5F5F69`, Border/Default `#E2E0E6`, Surface/Base `#F1F0EC`, Action/Primary `#592EFF`, Action/Secondary `#FAFAF8`, error `#DB332E`, disabled `#E5E5E8` / `#A6A6AD`, dashboard sidebar `#F5F6F9`, hero `#18171D`
- **Auth card:** 560 px, radius 24, padding 48, gap 24, Elevation/MD `0 4 12 rgba(0,0,0,.08)`; backdrop = landing + white 50 % + background blur
- **Profile card:** 440 px, padding 48/40, field label Inter 13/500, inputs 56 px
- **3g:** browser chrome 800×763 at (48, 140), customize panel 512×574 radius 16 padding 28, buttons 64 px
- **Dashboard:** sidebar 266 px (padding 24/20, gap 20), main padding 40, hero radius 24 padding 52/56, side panel 500 px, decline modal 560 px

Tokens live in `tailwind.config.js`.

## Tech

React 18 · TypeScript · Vite · Tailwind CSS · React Router · Zustand (persisted stores) · react-easy-crop · lucide-react · Vitest + Testing Library.

```
src/
  components/  ui primitives, auth, profile, website, shell, bookings, availability
  pages/       auth, onboarding, dashboard
  services/    mocked API (auth) with latency
  store/       auth, bookings, availability (zustand + localStorage)
  lib/         routes, time + call-phase helpers, crop, nav guard
  test/        flow tests
```

## Notes & assumptions

- No backend was requested, so auth/bookings are mocked behind a small service layer that a real API can replace.
- Dates in the bookings data are generated relative to “now”, so countdowns (“Starts in 2h 15m”, join window, live) are real.
- Social sign-in and items not drawn in Figma (Messages, Analytics…) show a short toast instead of a dead click.
- The **Demo** pill is a reviewer helper, not part of the design.

## AI tools used

Built with Claude (Anthropic) as a pair-programmer: inspecting the Figma file, extracting measurements/tokens, scaffolding components and writing tests. All output was reviewed, run and compared against the frames.
