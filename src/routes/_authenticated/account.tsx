import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccess } from "@/lib/account/access.functions";
import { VAULT_PRICING } from "@/lib/pricing";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/_authenticated/account")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Account — SZNVAULT" }, { name: "robots", content: "noindex" }] }),
  component: AccountPage,
});

function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchAccess = useServerFn(getMyAccess);
  const { data, isLoading } = useQuery({ queryKey: ["account", "access"], queryFn: () => fetchAccess() });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-nav text-nav-foreground">
      <Navbar />
      <main className="mx-auto max-w-xl px-5 py-24">
        <h1 className="text-center text-4xl font-extrabold tracking-tight sm:text-5xl">Your account</h1>
        <div className="mt-12 rounded-3xl border border-nav-border bg-nav p-8">
          {isLoading ? (
            <p className="text-nav-muted">Loading…</p>
          ) : (
            <dl className="space-y-6">
              <div>
                <dt className="text-xs font-bold tracking-[0.14em] text-nav-muted">EMAIL</dt>
                <dd className="mt-1 break-all text-lg font-semibold">{data?.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold tracking-[0.14em] text-nav-muted">ACCESS</dt>
                <dd className="mt-1 text-lg font-semibold">{data?.hasAccess ? "Full access" : "Basic"}</dd>
              </div>
            </dl>
          )}
          {!isLoading && (data?.hasAccess ? (
            <div className="mt-8 rounded-2xl bg-nav-pill p-6 text-center">
              <p className="font-semibold">You have access to everything.</p>
              <a href="https://discord.gg/MkHv3SSGZ3" target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full bg-nav-foreground px-6 py-2.5 text-sm font-bold text-nav">JOIN DISCORD</a>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl bg-nav-pill p-6 text-center">
              <p className="font-semibold">This email doesn't have access yet.</p>
              <p className="mt-2 text-sm text-nav-muted">Buy with this same email on Whop and your access unlocks automatically. If you just signed up, confirm your email first.</p>
              <a href="https://whop.com/checkout/plan_Bo8NofFDjnPco" target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full bg-nav-foreground px-6 py-2.5 text-sm font-bold text-nav">GET ACCESS — {VAULT_PRICING.symbol}{VAULT_PRICING.price}</a>
            </div>
          ))}
          <button
            onClick={signOut}
            className="mt-10 w-full rounded-full border border-nav-border py-3 text-sm font-bold tracking-[0.08em] transition-colors hover:bg-nav-pill"
          >
            SIGN OUT
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
