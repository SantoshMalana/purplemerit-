import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AuthCard, AuthLayout } from "@/components/auth/AuthLayout";
import { BackRow, EmailChip, StepHeading } from "@/components/auth/StepParts";
import { Button, PasswordField } from "@/components/ui";
import { routes } from "@/lib/routes";
import { signInWithPassword } from "@/services/auth";
import { useAuth } from "@/store/auth";

/** 3b — Continue with Email (Existing Account) + "Incorrect password" fallback. */
export default function Password() {
  const nav = useNavigate();
  const { email, signIn } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!email) return <Navigate to={routes.auth} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password || loading) return;
    setLoading(true);
    try {
      await signInWithPassword(email, password);
      signIn();
      nav(routes.bookings);
    } catch {
      setError("Incorrect password. Try again or reset it.");
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <BackRow to={routes.auth} />
          <EmailChip value={email} />
          <StepHeading title="Enter your password">Welcome back! Enter your password to continue.</StepHeading>
          <div>
            <PasswordField
              autoFocus
              aria-label="Password"
              placeholder="Enter your password"
              value={password}
              error={error}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
            />
            <div className="mt-3 flex justify-end">
              <Link
                to={routes.forgot}
                className="text-base font-semibold leading-6 text-ink underline-offset-2 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>
          <Button type="submit" block disabled={!password} loading={loading}>
            Log In
          </Button>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}
