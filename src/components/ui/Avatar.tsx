import { cn } from "@/lib/cn";

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
  tone?: "light" | "dark";
}

/** Initial-letter avatar (falls back to the image when provided). */
export function Avatar({ name, src, size = 32, className, tone = "light" }: AvatarProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold",
        tone === "light" ? "bg-surface-sunken text-ink" : "bg-white/10 text-white",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.38)) }}
      aria-hidden={!src}
    >
      {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : initials.slice(0, size < 28 ? 1 : 2)}
    </span>
  );
}
