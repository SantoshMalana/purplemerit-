import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthCard, AuthLayout } from "@/components/auth/AuthLayout";
import { BackRow, EmailChip, StepHeading } from "@/components/auth/StepParts";
import { Button, toast } from "@/components/ui";
import { routes } from "@/lib/routes";
import { sendResetLink } from "@/services/auth";
import { useAuth } from "@/store/auth";

const COOLDOWN = 30;

/** 3b-recovery-2 — Check Your Inbox. */
export default function CheckInbox() {
  const nav = useNavigate();
  const email = useAuth((s) => s.email);
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!email) return <Navigate to={routes.auth} replace />;

  const resend = async () => {
    if (cooldown > 0 || sending) return;
    setSending(true);
    await sendResetLink(email);
    setSending(false);
    setCooldown(COOLDOWN);
    toast({ message: "Reset link sent again", tone: "success" });
  };

  return (
    <AuthLayout>
      <AuthCard>
        <div className="flex flex-col gap-6">
          <BackRow to={routes.forgot} />
          <EmailChip value={email} />
          <StepHeading title="Check your inbox">We’ve sent a password reset link to {email}.</StepHeading>
          <Button block onClick={() => nav(routes.password)}>
            Back to Log In
          </Button>
          <p className="text-sm leading-5 text-muted">
            Didn’t get it?{" "}
            {cooldown > 0 ? (
              <span>Resend in 00:{String(cooldown).padStart(2, "0")}</span>
            ) : (
              <button
                type="button"
                onClick={resend}
                disabled={sending}
                className="text-muted underline-offset-2 hover:text-ink hover:underline disabled:opacity-60"
              >
                {sending ? "Sending…" : "Resend link"}
              </button>
            )}
          </p>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
