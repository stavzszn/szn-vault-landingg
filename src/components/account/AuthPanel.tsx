import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent, type ReactNode } from "react";
import { KeyRound, Mail, Ticket } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { signUpWithLicence } from "@/lib/account/signup.functions";
import { licenceSignupSchema } from "@/lib/account/licence-rules";
import artwork from "@/assets/landing-archive/photo-07.png.asset.json";

function Field({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-nav-foreground">{label}</span>
      <span className="flex items-center gap-3 border border-nav-border bg-nav-pill px-3 focus-within:border-nav-muted">
        <span className="text-nav-muted">{icon}</span>
        {children}
      </span>
    </label>
  );
}

const inputClass = "h-11 w-full bg-transparent text-sm text-nav-foreground outline-hidden placeholder:text-nav-muted";

export function AuthPanel({ initialMode = "signin", afterAuth }: { initialMode?: "signin" | "signup"; afterAuth?: () => void }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [licenseKey, setLicenseKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const signUp = useServerFn(signUpWithLicence);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const parsed = licenceSignupSchema.safeParse({ email, licenseKey, password });
        if (!parsed.success) {
          setError("Check your email, licence key (starts with SZN) and a password of at least 8 characters.");
          return;
        }
        const result = await signUp({ data: parsed.data });
        if (!result.ok) {
          setError(result.error);
          return;
        }
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (signInError) {
        setError("Wrong email or password.");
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
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-8 sm:py-12">
      <div className="grid min-h-[640px] overflow-hidden border-[6px] border-nav-pill bg-nav lg:grid-cols-2">
        <div className="flex items-center justify-center px-6 py-14 sm:px-12">
          <form onSubmit={onSubmit} className="w-full max-w-[320px]">
            <img src="/logo.png" alt="SZNVAULT logo" className="mx-auto mb-4 h-16 w-16 object-contain" />
            <p className="mb-10 text-center text-sm font-extrabold tracking-[0.18em]">SZNVAULT</p>
            <div className="space-y-5">
              <Field label="Email" icon={<Mail className="h-4 w-4" />}>
                <input type="email" required autoComplete="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </Field>
              {mode === "signup" && (
                <Field label="Licence key" icon={<Ticket className="h-4 w-4" />}>
                  <input required placeholder="SZN…" value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} className={`${inputClass} uppercase`} />
                </Field>
              )}
              <Field label="Password" icon={<KeyRound className="h-4 w-4" />}>
                <input type="password" required autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
              </Field>
            </div>
            {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
            <button type="submit" disabled={busy} className="mt-8 h-11 w-full bg-nav-foreground text-sm font-semibold text-nav transition-opacity hover:opacity-90 disabled:opacity-50">
              {busy ? "Please wait…" : mode === "signin" ? "Login" : "Create account"}
            </button>
            <p className="mt-4 text-center text-xs text-nav-muted">
              {mode === "signin" ? "Don't have an account? " : "Already have an account? "}
              <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }} className="font-semibold text-nav-foreground underline underline-offset-2">
                {mode === "signin" ? "Sign up" : "Login"}
              </button>
            </p>
            {mode === "signup" && (
              <p className="mt-6 text-center text-xs text-nav-muted">Use the email you bought with and the licence key we sent you.</p>
            )}
          </form>
        </div>
        <div className="relative hidden bg-nav lg:block" aria-hidden="true">
          <img src={artwork.url} alt="" className="auth-dots absolute inset-0 h-full w-full object-cover" />
        </div>
      </div>
    </div>
  );
}
