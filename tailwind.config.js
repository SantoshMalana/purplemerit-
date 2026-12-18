/** @type {import('tailwindcss').Config} */
// Design tokens sampled from the Figma file (1440px desktop frames, viewed at 100%).
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          DEFAULT: "#18181B", // headings, primary buttons
          soft: "#27272A",
        },
        muted: "#52525B", // body / subtitles
        subtle: "#71717A", // placeholders, hints
        faint: "#A1A1AA", // disabled text
        line: {
          DEFAULT: "#E4E4E7", // input + card borders
          soft: "#EDEDED",
        },
        surface: {
          DEFAULT: "#FAFAFA", // secondary buttons, chips
          page: "#F7F7F7", // lo-fi landing background
          sunken: "#F4F4F5",
        },
        disabled: "#E4E4E7",
        brand: {
          DEFAULT: "#5B3DF5", // creator website purple
          dark: "#4A2FE0",
          soft: "#EFEBFF",
        },
        danger: {
          DEFAULT: "#DC2626",
          soft: "#FEF2F2",
          line: "#FCA5A5",
        },
        warn: {
          DEFAULT: "#C2410C",
          soft: "#FFF4E5",
        },
        success: {
          DEFAULT: "#16A34A",
          soft: "#ECFDF3",
          toast: "#15803D",
        },
      },
      borderRadius: {
        card: "24px",
        field: "8px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.04), 0 12px 32px -8px rgba(16,24,40,0.10)",
        pop: "0 8px 24px -4px rgba(16,24,40,0.12), 0 2px 6px rgba(16,24,40,0.06)",
        panel: "-12px 0 32px -8px rgba(16,24,40,0.12)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "pop-in": {
          from: { opacity: "0", transform: "translateY(6px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "slide-in": { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
        "toast-in": {
          from: { opacity: "0", transform: "translate(-50%, 12px)" },
          to: { opacity: "1", transform: "translate(-50%, 0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 150ms ease-out",
        "pop-in": "pop-in 180ms ease-out",
        "slide-in": "slide-in 220ms cubic-bezier(0.2,0.8,0.2,1)",
        "toast-in": "toast-in 200ms ease-out",
      },
    },
  },
  plugins: [],
};
