import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthCard, AuthLayout } from "@/components/auth/AuthLayout";
import { BackRow, EmailChip, StepHeading } from "@/components/auth/StepParts";
import { Button } from "@/components/ui";
import { routes } from "@/lib/routes";
import { sendResetLink } from "@/services/auth";
import { useAuth } from "@/store/auth";

/** 3b-recovery-1 — Reset Password (Request). */
export default function ResetPassword() {
  const nav = useNavigate();
  const email = useAuth((s) => s.email);
  const [loading, setLoading] = useState(false);

  if (!email) return <Navigate to={routes.auth} replace />;

  const send = async () => {
    setLoading(true);
    await sendResetLink(email);
    nav(routes.checkInbox);
  };

  return (
    <AuthLayout>
      <AuthCard>
        <div className="flex flex-col gap-6">
          <BackRow to={routes.password} />
          <EmailChip value={email} />
          <StepHeading title="Reset your password">We’ll send a reset link to the email above.</StepHeading>
          <Button block onClick={send} loading={loading}>
            Send Reset Link
          </Button>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
