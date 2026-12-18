import { useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AlertTriangle, Plus, User } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { CropCard, UploadFailedCard } from "@/components/profile/CropCard";
import { Spinner } from "@/components/ui";
import { cn } from "@/lib/cn";
import { readAsDataURL } from "@/lib/cropImage";
import { routes } from "@/lib/routes";
import { checkUsername } from "@/services/auth";
import { delay } from "@/services/mock";
import { useAuth } from "@/store/auth";

const MAX_BYTES = 5 * 1024 * 1024;
const TOO_LARGE = "This file is too large. Please use a PNG or JPG under 5MB.";
const BAD_TYPE = "Unsupported file. Please use a PNG or JPG under 5MB.";

type Stage = { kind: "form" } | { kind: "crop"; src: string } | { kind: "failed"; file: File };

/** Inter-based field used by the profile card (label 13/medium, 56px input, 6px gap). */
function Field({
  label,
  error,
  className,
  ...rest
}: { label: string; error?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5 font-inter", className)}>
      <span className="text-[13px] font-medium leading-4 text-muted">{label}</span>
      <input
        {...rest}
        aria-invalid={error}
        className={cn(
          "h-14 w-full min-w-0 rounded-field border bg-white px-4 text-base text-ink outline-none transition-colors placeholder:text-[#8E8D94]",
          error ? "border-[1.5px] border-danger" : "border-line focus:border-ink",
        )}
      />
    </label>
  );
}

function suggestionsFor(first: string, last: string, username: string) {
  const f = first.trim().toLowerCase().replace(/[^a-z0-9]/g, "") || username;
  const l = last.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const s = [l ? `${f}.${l}` : `${f}.official`, l ? `${f}_${l[0]}` : `${f}_1`, `its${f}`];
  return Array.from(new Set(s)).filter((x) => x !== username);
}

/** 3f — Profile Completion (PRO-001 / PRO-002) + crop, upload and username fallbacks. */
export default function Profile() {
  const nav = useNavigate();
  const { signedIn, profile, setProfile } = useAuth();
  const [first, setFirst] = useState(profile.name.split(" ")[0] ?? "");
  const [last, setLast] = useState(profile.name.split(" ").slice(1).join(" "));
  const [username, setUsername] = useState(profile.username);
  const [photo, setPhoto] = useState<string | null>(profile.photo);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [stage, setStage] = useState<Stage>({ kind: "form" });
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!signedIn) return <Navigate to={routes.auth} replace />;

  const filled = first.trim() && last.trim() && username.trim();

  const pick = () => fileRef.current?.click();

  const handleFile = async (file: File) => {
    // Demo hook: any file whose name contains "fail" simulates a network failure.
    if (!/^image\/(png|jpe?g)$/.test(file.type)) return setPhotoError(BAD_TYPE);
    if (file.size > MAX_BYTES) return setPhotoError(TOO_LARGE);
    setPhotoError(null);
    await delay(350);
    if (/fail/i.test(file.name)) return setStage({ kind: "failed", file });
    setStage({ kind: "crop", src: await readAsDataURL(file) });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!filled || loading) return;
    if (!photo) {
      setPhotoError("A profile photo is required");
      return;
    }
    setLoading(true);
    const { available } = await checkUsername(username);
    if (!available) {
      setUsernameError("This username is already taken.");
      setSuggestions(suggestionsFor(first, last, username));
      setLoading(false);
      return;
    }
    setProfile({ name: `${first.trim()} ${last.trim()}`, username, photo });
    nav(routes.website);
  };

  // Button colour follows the Figma states: empty → disabled, photo error → slate, username error → ink, ready → brand.
  // Purple only when everything is ready (PRO-002); filled but no photo stays neutral until submit.
  const btnTone = !filled
    ? "bg-disabled text-faint cursor-not-allowed"
    : photoError
      ? "bg-[#8A8A92] text-white"
      : usernameError || !photo
        ? "bg-ink text-white hover:bg-ink-soft"
        : "bg-brand text-white hover:bg-brand-dark";

  const fileInput = (
    <input
      ref={fileRef}
      type="file"
      accept="image/png,image/jpeg"
      className="hidden"
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) handleFile(f);
      }}
    />
  );

  if (stage.kind === "crop")
    return (
      <AuthLayout>
        <CropCard
          src={stage.src}
          onCancel={() => setStage({ kind: "form" })}
          onSave={(url) => {
            setPhoto(url);
            setPhotoError(null);
            setStage({ kind: "form" });
          }}
        />
      </AuthLayout>
    );

  if (stage.kind === "failed")
    return (
      <AuthLayout>
        {fileInput}
        <UploadFailedCard
          onCancel={() => setStage({ kind: "form" })}
          onRetry={() => {
            setStage({ kind: "form" });
            pick();
          }}
        />
      </AuthLayout>
    );

  return (
    <AuthLayout>
      <section className="w-full max-w-[440px] animate-fade-in rounded-card border border-line bg-white px-6 py-12 shadow-[0_4px_16px_rgba(0,0,0,0.06)] sm:px-10">
        <form onSubmit={submit} noValidate className="flex flex-col gap-6 font-inter">
          <header className="text-center">
            <h1 className="text-[28px] font-bold leading-[34px] text-primary">Complete your profile</h1>
            <p className="mt-6 text-sm leading-none text-muted">This is how fans will see you.</p>
          </header>

          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-2">
            {fileInput}
            <button
              type="button"
              onClick={pick}
              aria-label={photo ? "Replace profile photo" : "Upload profile photo"}
              className={cn(
                "group relative h-[90px] w-[90px] rounded-full",
                photoError && "ring-[1.5px] ring-danger ring-offset-0",
              )}
            >
              {photo ? (
                <img src={photo} alt="Profile" className="h-full w-full rounded-full object-cover" />
              ) : (
                <span className="grid h-full w-full place-items-center rounded-full bg-[#D9D9D9] text-[#8E8D94] transition-colors group-hover:bg-[#D0D0D0]">
                  <User className="h-9 w-9" strokeWidth={1.5} />
                </span>
              )}
              {!photo && (
                <span className="absolute bottom-0.5 right-0.5 grid h-[22px] w-[22px] place-items-center rounded-full border-2 border-white bg-primary text-white">
                  <Plus className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
            </button>
            {photo && (
              <button type="button" onClick={pick} className="text-xs font-medium text-muted underline underline-offset-2 hover:text-ink">
                Replace Photo
              </button>
            )}
            {photoError && (
              <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs leading-none text-danger">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                {photoError}
              </p>
            )}
          </div>

          {/* Field Row — Name */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name" placeholder="First name" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} />
            <Field label="Last Name" placeholder="Last name" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} />
          </div>

          {/* Field — Username */}
          <div className="flex flex-col gap-1.5">
            <Field
              label="Username"
              placeholder="Choose a username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              error={!!usernameError}
              onChange={(e) => {
                setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 30));
                setUsernameError(null);
              }}
            />
            {usernameError && (
              <>
                <p role="alert" className="flex items-center gap-1.5 text-xs leading-none text-danger">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  {usernameError}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-muted">Try:</span>
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setUsername(s);
                        setUsernameError(null);
                      }}
                      className="h-[22px] rounded-full bg-surface-base px-2.5 text-[11px] font-medium text-ink transition-colors hover:bg-[#E6E4DE]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <p className="text-center text-xs leading-none text-muted">creators.app/{username || "username"}</p>

          <button
            type="submit"
            disabled={!filled || loading}
            className={cn(
              "inline-flex h-12 w-full items-center justify-center gap-2 rounded-field font-sans text-base font-semibold transition-colors",
              btnTone,
            )}
          >
            {loading && <Spinner className="h-4 w-4" />}
            Continue
          </button>
        </form>
      </section>
    </AuthLayout>
  );
}
