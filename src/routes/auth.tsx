import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { signUpWithLicence } from "@/lib/account/signup.functions";
import { licenceSignupSchema } from "@/lib/account/licence-rules";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { mode?: "signup" | "signin" } =>
    s["mode"] === "signup" ? { mode: "signup" } : {},
  head: () => ({ meta: [{ title: "Sign in — SZNVAULT" }] }),
  component: AuthPage,
});

const inputClass =
  "w-full rounded-2xl border border-border bg-background px-4 py-3 text-base outline-hidden transition-colors focus:border-foreground";

function AuthPage() {
  const { mode: initialMode } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">(initialMode ?? "signin");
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
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInError) {
        setError("Wrong email or password.");
        return;
      }
      navigate({ to: "/account", replace: true });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-md px-5 py-20">
        <h1 className="text-center text-4xl font-extrabold tracking-tight">
          {mode === "signin" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-3 text-center text-muted-foreground">
          {mode === "signin" ? "Sign in with your email and password." : "Use the email you bought with and your licence key."}
        </p>
        <form onSubmit={onSubmit} className="mt-10 space-y-4 rounded-3xl border border-border bg-card p-6 sm:p-8">
          <label className="block space-y-2">
            <span className="text-xs font-bold tracking-[0.14em] text-muted-foreground">EMAIL</span>
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </label>
          {mode === "signup" && (
            <label className="block space-y-2">
              <span className="text-xs font-bold tracking-[0.14em] text-muted-foreground">LICENCE KEY</span>
              <input required value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="SZN…" className={`${inputClass} uppercase`} />
            </label>
          )}
          <label className="block space-y-2">
            <span className="text-xs font-bold tracking-[0.14em] text-muted-foreground">PASSWORD</span>
            <input type="password" required minLength={mode === "signup" ? 8 : 1} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-full bg-foreground py-3 text-sm font-bold tracking-[0.08em] text-background transition-opacity hover:opacity-90 disabled:opacity-50">
            {busy ? "PLEASE WAIT…" : mode === "signin" ? "SIGN IN" : "CREATE ACCOUNT"}
          </button>
          <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }} className="w-full text-sm text-muted-foreground hover:text-foreground">
            {mode === "signin" ? "Have a licence key? Create an account" : "Already have an account? Sign in"}
          </button>
        </form>
      </main>
    </div>
  );
}
