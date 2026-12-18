import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/cn";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: ReactNode;
  labelAction?: ReactNode; // right side of the label row, e.g. "Use Mobile Number"
  error?: string | null;
  hint?: ReactNode;
  trailing?: ReactNode; // icon button inside the field (eye toggle)
  leading?: ReactNode;
  size?: "lg" | "md";
  containerClassName?: string;
}

// lg = 56px auth fields, md = 40px dashboard fields
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, labelAction, error, hint, trailing, leading, size = "lg", className, containerClassName, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={cn("flex flex-col", containerClassName)}>
      {(label || labelAction) && (
        <div className={cn("flex items-center justify-between", size === "lg" ? "mb-6" : "mb-1.5")}>
          {label ? (
            <label
              htmlFor={inputId}
              className={cn("font-medium text-ink", size === "lg" ? "text-base" : "text-[13px]")}
            >
              {label}
            </label>
          ) : (
            <span />
          )}
          {labelAction}
        </div>
      )}
      <div
        className={cn(
          "flex items-center rounded-field border bg-white transition-colors focus-within:border-ink",
          size === "lg" ? "h-14 px-4" : "h-10 px-3",
          error ? "border-danger focus-within:border-danger" : "border-line",
        )}
      >
        {leading}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(
            "h-full w-full min-w-0 bg-transparent text-ink outline-none placeholder:text-[#8E8D94]",
            size === "lg" ? "text-base" : "text-[14px]",
            className,
          )}
          {...rest}
        />
        {trailing}
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="mt-3 flex items-center gap-1.5 font-inter text-xs leading-none text-danger">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-3 text-[13px] leading-4 text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
