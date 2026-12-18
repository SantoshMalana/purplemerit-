import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./Spinner";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "brand" | "link";
type Size = "lg" | "md" | "sm" | "xs";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  block?: boolean;
}

// Sizes measured from the Figma frames at 100%:
// lg = auth CTA (48px), md = social / dashboard (40px), sm = card actions (32px), xs = chips (28px)
const sizes: Record<Size, string> = {
  lg: "h-12 px-5 text-base rounded-field",
  md: "h-10 px-4 text-[15px] rounded-field",
  sm: "h-8 px-3 text-[13px] rounded-[6px]",
  xs: "h-7 px-2.5 text-xs rounded-[6px]",
};

const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-white hover:bg-ink-soft disabled:bg-disabled disabled:text-faint disabled:hover:bg-disabled",
  secondary:
    "bg-surface text-ink border border-line-soft hover:bg-surface-sunken disabled:text-faint",
  outline: "bg-white text-ink border border-line hover:bg-surface disabled:text-faint",
  ghost: "bg-transparent text-ink hover:bg-surface-sunken disabled:text-faint",
  danger: "bg-danger text-white hover:bg-red-700 disabled:opacity-60",
  brand: "bg-brand text-white hover:bg-brand-dark disabled:opacity-60",
  link: "h-auto px-0 bg-transparent text-ink underline-offset-2 hover:underline",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "lg", loading, block, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold transition-colors",
        sizes[size],
        variants[variant],
        block && "w-full",
        className,
      )}
      {...rest}
    >
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
});
