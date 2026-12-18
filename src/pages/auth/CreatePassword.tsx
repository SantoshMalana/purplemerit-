import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { AuthCard, AuthLayout } from "@/components/auth/AuthLayout";
import { BackRow, EmailChip, StepHeading } from "@/components/auth/StepParts";
import { Button, PasswordField } from "@/components/ui";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import { createAccount, passwordStrength } from "@/services/auth";
import { useAuth } from "@/store/auth";

const WEAK = "Password must be 8+ characters and include a letter, a number, and a symbol.";

/** 3c — Continue with Email (New Account) + "Weak password" fallback. */
export default function CreatePassword() {
  const nav = useNavigate();
  const { email, signIn } = useAuth();
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!email) return <Navigate to={routes.auth} replace />;

  const { strong, checks } = passwordStrength(password);
  // Figma: the error replaces the hint once the user has finished typing a weak password,
  // and "Create Account" stays disabled until the rule is met.
  const showError = touched && password.length > 0 && !strong;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!strong || loading) return;
    setLoading(true);
    await createAccount(email, password);
    signIn();
    nav(routes.profile);
  };

  const rules = [
    { ok: checks.length, label: "8+ characters" },
    { ok: checks.letter, label: "A letter" },
    { ok: checks.number, label: "A number" },
    { ok: checks.symbol, label: "A symbol" },
  ];

  return (
    <AuthLayout>
      <AuthCard>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <BackRow to={routes.auth} />
          <EmailChip value={email} />
          <StepHeading title="Create a password">You’re creating a new Creators.app account.</StepHeading>
          <div>
            <PasswordField
              autoFocus
              autoComplete="new-password"
              aria-label="Create a password"
              placeholder="Create a password"
              value={password}
              error={showError ? WEAK : null}
              hint={showError ? undefined : "Use 8+ characters with a mix of letters, numbers & symbols."}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched(true)}
              onKeyDown={(e) => e.key === "Enter" && setTouched(true)}
            />
            {password.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1" aria-label="Password requirements">
                {rules.map((r) => (
                  <li
                    key={r.label}
                    className={cn("flex items-center gap-1 text-xs", r.ok ? "text-success" : "text-faint")}
                  >
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                    {r.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Button type="submit" block disabled={!strong} loading={loading}>
            Create Account
          </Button>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}
