import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TextField, type TextFieldProps } from "./TextField";

export const PasswordField = forwardRef<HTMLInputElement, Omit<TextFieldProps, "type" | "trailing">>(
  function PasswordField(props, ref) {
    const [visible, setVisible] = useState(false);
    const Icon = visible ? EyeOff : Eye;
    return (
      <TextField
        ref={ref}
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        trailing={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="ml-2 grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-sunken"
            aria-label={visible ? "Hide password" : "Show password"}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
        }
        {...props}
      />
    );
  },
);
