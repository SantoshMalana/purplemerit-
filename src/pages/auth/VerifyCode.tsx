import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { AuthCard, AuthLayout } from "@/components/auth/AuthLayout";
import { OtpInput } from "@/components/auth/OtpInput";
import { BackRow, StepHeading } from "@/components/auth/StepParts";
import { Button, toast } from "@/components/ui";
import { routes } from "@/lib/routes";
import { formatPhone, sendOtp, verifyOtp } from "@/services/auth";
import { useAuth } from "@/store/auth";

const RESEND_SECONDS = 30;

/** 3e — OTP Verification (ACC-004) + "Incorrect code" fallback. */
export default function VerifyCode() {
  const nav = useNavigate();
  const { phone, signIn, setMethod } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  if (!phone) return <Navigate to={routes.auth} replace />;

  const verify = async (value = code) => {
    if (!/^\d{6}$/.test(value) || loading) return;
    setLoading(true);
    try {
      await verifyOtp(phone, value);
      signIn();
      nav(routes.profile);
    } catch {
      setError("That code didn’t match. Try again.");
      setLoading(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    verify();
  };

  const resend = async () => {
    setResending(true);
    await sendOtp(phone);
    setResending(false);
    setCode("");
    setError(null);
    setSeconds(RESEND_SECONDS);
    toast({ message: `New code sent to ${formatPhone(phone)}`, tone: "success" });
  };

  return (
    <AuthLayout>
      <AuthCard>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <BackRow
            onClick={() => {
              setMethod("phone");
              nav(routes.auth);
            }}
          />
          <StepHeading title="Enter verification code">We sent a 6-digit code to {formatPhone(phone)}.</StepHeading>
          <OtpInput
            value={code}
            error={!!error}
            disabled={loading}
            onChange={(v) => {
              setCode(v);
              if (error) setError(null);
            }}
          />
          {error && (
            <p role="alert" className="-mt-1 flex items-center gap-1.5 font-inter text-xs leading-none text-danger">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              {error}
            </p>
          )}
          <p className="text-center text-sm leading-5 text-muted">
            Didn’t get a code?{" "}
            {seconds > 0 ? (
              <span className="text-ink">Resend in 00:{String(seconds).padStart(2, "0")}</span>
            ) : (
              <button
                type="button"
                onClick={resend}
                disabled={resending}
                className="font-medium text-ink underline-offset-2 hover:underline disabled:opacity-60"
              >
                {resending ? "Sending…" : "Resend code"}
              </button>
            )}
          </p>
          <Button type="submit" block disabled={!/^\d{6}$/.test(code)} loading={loading}>
            Verify
          </Button>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}
