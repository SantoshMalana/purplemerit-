import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Smartphone } from "lucide-react";
import { AuthCard, AuthCardFooter, AuthHeader, AuthLayout } from "@/components/auth/AuthLayout";
import { SocialButtons } from "@/components/auth/SocialButtons";
import { Button, TextField } from "@/components/ui";
import { routes } from "@/lib/routes";
import { formatPhone, isValidEmail, isValidPhone, lookupEmail, normalizePhone, sendOtp } from "@/services/auth";
import { useAuth } from "@/store/auth";

/** Formats raw input as "+91 98765 43210" while typing. */
function maskPhone(raw: string) {
  // drop our own "+91" prefix before reading digits, otherwise "91" leaks into the number
  let d = raw.trim().replace(/^\+91/, "").replace(/\D/g, "");
  if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
  d = d.slice(0, 10);
  if (!d) return "";
  return `+91 ${d.slice(0, 5)}${d.length > 5 ? " " + d.slice(5) : ""}`;
}

const switchCls =
  "inline-flex items-center gap-1.5 text-base font-medium text-muted transition-colors hover:text-ink";

/** 3a — Sign In or Sign Up (email: ACC-001, phone: ACC-001a) + invalid email fallback. */
export default function SignIn() {
  const nav = useNavigate();
  const { method, setMethod, email: savedEmail, phone: savedPhone, setEmail, setPhone } = useAuth();
  const [email, setEmailValue] = useState(savedEmail);
  const [phone, setPhoneValue] = useState(savedPhone ? maskPhone(savedPhone) : "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const firstRender = useRef(true);
  useEffect(() => {
    // keep the resting state identical to the Figma frame; only focus after a method switch
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setError(null);
    inputRef.current?.focus();
  }, [method]);

  const isEmail = method === "email";
  const value = isEmail ? email : phone;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (isEmail) {
      if (!isValidEmail(email)) return setError("Please enter a valid email address.");
      setLoading(true);
      const clean = email.trim().toLowerCase();
      const { exists } = await lookupEmail(clean);
      setEmail(clean, !exists);
      nav(exists ? routes.password : routes.createPassword);
    } else {
      if (!isValidPhone(phone)) return setError("Please enter a valid 10-digit mobile number.");
      setLoading(true);
      await sendOtp(phone);
      setPhone(normalizePhone(phone));
      nav(routes.otp);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader title="Welcome to Creators.app" subtitle="Please sign in or sign up below." />

        <form className="mt-6" onSubmit={submit} noValidate>
          {isEmail ? (
            <TextField
              ref={inputRef}
              key="email"
              label="Email"
              labelAction={
                <button type="button" className={switchCls} onClick={() => setMethod("phone")}>
                  <Smartphone className="h-4 w-4" strokeWidth={1.75} />
                  Use Mobile Number
                </button>
              }
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={email}
              error={error}
              onChange={(e) => {
                setEmailValue(e.target.value);
                if (error) setError(null);
              }}
            />
          ) : (
            <TextField
              ref={inputRef}
              key="phone"
              label="Mobile number"
              labelAction={
                <button type="button" className={switchCls} onClick={() => setMethod("email")}>
                  <Mail className="h-4 w-4" strokeWidth={1.75} />
                  Use Email
                </button>
              }
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="+91 00000 00000"
              value={phone}
              error={error}
              onChange={(e) => {
                setPhoneValue(maskPhone(e.target.value));
                if (error) setError(null);
              }}
            />
          )}

          <Button type="submit" block className="mt-6" disabled={!value.trim()} loading={loading}>
            {isEmail ? "Continue with Email" : "Send Code"}
          </Button>
          {!isEmail && phone && isValidPhone(phone) && (
            <p className="sr-only" aria-live="polite">
              We will send a code to {formatPhone(phone)}
            </p>
          )}
        </form>

        {isEmail && (
          <AuthCardFooter>
            <SocialButtons />
          </AuthCardFooter>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
