import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, KeyRound, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import artwork from "@/assets/landing-archive/photo-07.png.asset.json";

const enter = "animate-in fade-in fill-mode-backwards";

function Field({
  label,
  icon,
  children,
  className,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", enter, "slide-in-from-bottom-3 duration-500", className)}>
      <span className="mb-1.5 block text-sm font-semibold text-nav-foreground">{label}</span>
      <span className="group flex items-center gap-3 border border-nav-border bg-nav-pill px-3 transition-colors duration-300 focus-within:border-nav-muted">
        <span className="text-nav-muted transition-colors duration-300 group-focus-within:text-nav-foreground">{icon}</span>
        {children}
      </span>
    </label>
  );
}

const inputClass = "h-10 w-full bg-transparent text-sm text-nav-foreground outline-hidden placeholder:text-nav-muted";

export function AuthPanel({ initialMode = "signin", afterAuth }: { initialMode?: "signin" | "signup"; afterAuth?: () => void }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      // Strict allow-list validation: blocks control characters, line breaks (log injection) and markup.
      const cleanEmail = email.trim().toLowerCase();
      if (cleanEmail.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(cleanEmail)) {
        setError("Enter a valid email address.");
        return;
      }
      if (password.length > 128 || /[\u0000-\u001f\u007f]/.test(password)) {
        setError("Password contains characters that aren't allowed.");
        return;
      }
      if (mode === "signup") {
        if (password.length < 8) {
          setError("Use a password of at least 8 characters.");
          return;
        }
        if (password !== confirm) {
          setError("The passwords don't match.");
          return;
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: `${window.location.origin}/account` },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (!data.session) {
          setNotice("Check your inbox and confirm your email, then log in.");
          setMode("signin");
          return;
        }
        if (afterAuth) afterAuth();
        else navigate({ to: "/account", replace: true });
        return;
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (signInError) {
        setError(
          signInError.code === "email_not_confirmed"
            ? "Please confirm your email first — check your inbox and spam folder."
            : "Wrong email or password.",
        );
        return;
      }
      if (afterAuth) afterAuth();
      else navigate({ to: "/account", replace: true });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex flex-1 flex-col px-4 py-4 sm:px-8 sm:py-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
        <div className="auth-halo h-[70%] w-[78%] animate-auth-halo blur-3xl" />
      </div>

      <div className={cn("relative z-10 grid flex-1 overflow-hidden border-[6px] border-nav-pill bg-nav lg:grid-cols-2", enter, "zoom-in-95 duration-700")}>
        <div className="flex items-center justify-center px-6 py-8 sm:px-12 sm:py-10">
          <form key={mode} onSubmit={onSubmit} className="w-full max-w-[320px]">
            <img
              src="/logo.png"
              alt="SZNVAULT logo"
              className={cn("mx-auto mb-3 h-12 w-12 object-contain", enter, "zoom-in-90 duration-500 delay-100")}
            />
            <p className={cn("mb-6 text-center text-sm font-extrabold tracking-[0.18em]", enter, "duration-700 delay-200")}>SZNVAULT</p>
            <div className="space-y-4">
              <Field label="Email" icon={<Mail className="h-4 w-4" />} className="delay-300">
                <input type="email" required autoComplete="email" maxLength={254} placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Password" icon={<KeyRound className="h-4 w-4" />} className="delay-400">
                <input type="password" required autoComplete={mode === "signup" ? "new-password" : "current-password"} maxLength={128} placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
              </Field>
              {mode === "signup" && (
                <Field label="Confirm password" icon={<KeyRound className="h-4 w-4" />} className="delay-500">
                  <input type="password" required maxLength={128} autoComplete="new-password" placeholder="Repeat your password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
                </Field>
              )}
            </div>
            {notice && !error && (
              <p role="status" className={cn("mt-3 text-sm text-nav-foreground", enter, "slide-in-from-top-2 duration-300")}>
                {notice}
              </p>
            )}
            {error && (
              <p role="alert" className={cn("mt-3 text-sm text-destructive", enter, "slide-in-from-top-2 duration-300")}>
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className={cn(
                "group mt-6 flex h-10 w-full items-center justify-center gap-2 bg-nav-foreground text-sm font-semibold text-nav transition-[transform,opacity] duration-300 hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0 disabled:opacity-50",
                enter,
                "slide-in-from-bottom-3 duration-500 delay-500",
              )}
            >
              {busy ? "Please wait…" : mode === "signin" ? "Login" : "Create account"}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <p className={cn("mt-3 text-center text-xs text-nav-muted", enter, "duration-500 delay-600")}>
              {mode === "signin" ? "Don't have an account? " : "Already have an account? "}
              <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); setNotice(null); }} className="font-semibold text-nav-foreground underline underline-offset-2">
                {mode === "signin" ? "Sign up" : "Login"}
              </button>
            </p>
            {mode === "signup" && (
              <p className={cn("mt-4 text-center text-xs text-nav-muted", enter, "duration-500 delay-700")}>
                Use the same email you bought with on Whop to unlock full access.
              </p>
            )}
          </form>
        </div>
        <div className={cn("relative hidden bg-nav lg:block", enter, "duration-1000 delay-200")} aria-hidden="true">
          <img src={artwork.url} alt="" className="auth-dots absolute inset-0 h-full w-full object-cover animate-auth-drift" />
        </div>
      </div>
    </div>
  );
}
