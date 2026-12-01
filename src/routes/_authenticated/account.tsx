import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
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
  const { data, isLoading } = useQuery({
    queryKey: ["account"],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) return null;
      const { data: profile } = await supabase
        .from("profiles")
        .select("email, created_at, license_id")
        .eq("id", user.id)
        .maybeSingle();
      return { email: user.email ?? profile?.email ?? "", since: profile?.created_at ?? user.created_at, hasLicence: !!profile?.license_id };
    },
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-xl px-5 py-24">
        <h1 className="text-center text-4xl font-extrabold tracking-tight sm:text-5xl">Your account</h1>
        <div className="mt-12 rounded-3xl border border-border bg-card p-8">
          {isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <dl className="space-y-6">
              <div>
                <dt className="text-xs font-bold tracking-[0.14em] text-muted-foreground">EMAIL</dt>
                <dd className="mt-1 break-all text-lg font-semibold">{data?.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold tracking-[0.14em] text-muted-foreground">LICENCE</dt>
                <dd className="mt-1 text-lg font-semibold">{data?.hasLicence ? "Active" : "No licence linked"}</dd>
              </div>
              {data?.since && (
                <div>
                  <dt className="text-xs font-bold tracking-[0.14em] text-muted-foreground">MEMBER SINCE</dt>
                  <dd className="mt-1 text-lg font-semibold">{new Date(data.since).toLocaleDateString()}</dd>
                </div>
              )}
            </dl>
          )}
          <button
            onClick={signOut}
            className="mt-10 w-full rounded-full border border-border py-3 text-sm font-bold tracking-[0.08em] transition-colors hover:bg-secondary"
          >
            SIGN OUT
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
