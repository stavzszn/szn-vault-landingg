import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, Captions, GraduationCap, House, LibraryBig, Lock, WandSparkles, Workflow, type LucideIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccess } from "@/lib/account/access.functions";
import { VAULT_PRICING } from "@/lib/pricing";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { cn } from "@/lib/utils";

const TABS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Home", icon: House },
  { id: "course", label: "Course", icon: GraduationCap },
  { id: "workflows", label: "Workflows", icon: Workflow },
  { id: "prompts", label: "Prompt Library", icon: LibraryBig },
  { id: "guides", label: "Guides", icon: BookOpen },
  { id: "prompt-studio", label: "Prompt Studio", icon: WandSparkles },
  { id: "caption-studio", label: "Caption Studio", icon: Captions },
];
const CHECKOUT = "https://whop.com/checkout/plan_Bo8NofFDjnPco";
const DISCORD = "https://discord.gg/MkHv3SSGZ3";

export const Route = createFileRoute("/_authenticated/account")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { tab?: string } =>
    typeof s["tab"] === "string" ? { tab: s["tab"] } : {},
  head: () => ({ meta: [{ title: "Account — SZNVAULT" }, { name: "robots", content: "noindex" }] }),
  component: AccountPage,
});

function Card({ title, badge, children }: { title: string; badge?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-2xl border border-nav-border bg-nav-pill p-7">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {badge}
      </div>
      {children}
    </div>
  );
}

const btn = "inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-bold tracking-[0.06em] transition-opacity hover:opacity-85";

function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { tab = "home" } = Route.useSearch();
  const active = TABS.find((t) => t.id === tab) ?? TABS[0]!;
  const fetchAccess = useServerFn(getMyAccess);
  const { data, isLoading } = useQuery({ queryKey: ["account", "access"], queryFn: () => fetchAccess() });
  const email = data?.email ?? "";
  const raw = email.split("@")[0]?.replace(/[^a-zA-Z]/g, "") ?? "";
  const name = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "there";

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-nav text-nav-foreground">
      <Navbar />
      <main className="mx-auto max-w-[1400px] px-5 py-14 sm:px-[52px]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-nav-foreground text-xl font-bold text-nav">{name.charAt(0)}</span>
            <h1 className="truncate text-4xl font-extrabold tracking-tight sm:text-6xl">Hi, {name}.</h1>
          </div>
          <button onClick={signOut} className="shrink-0 text-sm text-nav-muted underline underline-offset-4 hover:text-nav-foreground">Sign out</button>
        </div>

        <nav className="mt-10 flex gap-1 overflow-x-auto border-b border-nav-border" aria-label="Account sections">
          {TABS.map((t) => (
            <Link
              key={t.id}
              to="/account"
              search={t.id === "home" ? {} : { tab: t.id }}
              className={cn(
                "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                t.id === active.id ? "border-nav-foreground text-nav-foreground" : "border-transparent text-nav-muted hover:text-nav-foreground",
              )}
            >
              <t.icon className="h-4 w-4" strokeWidth={1.75} />
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8">
          {isLoading ? (
            <p className="text-nav-muted">Loading…</p>
          ) : active.id === "home" ? (
            <div className="grid gap-5 md:grid-cols-3">
              <Card
                title="Membership"
                badge={<span className={cn("rounded-full px-3 py-1 text-xs font-bold", data?.hasAccess ? "bg-nav-foreground text-nav" : "border border-nav-border text-nav-muted")}>{data?.hasAccess ? "Active" : "Basic"}</span>}
              >
                <p className="mt-2 flex items-end gap-2">
                  <span className="text-7xl font-extrabold tracking-tight">{VAULT_PRICING.symbol}{VAULT_PRICING.price}</span>
                  <span className="mb-2 text-sm text-nav-muted">one-time</span>
                </p>
                <p className="mt-3 text-sm text-nav-muted">{data?.hasAccess ? "Lifetime access to every workflow and update." : "Buy with this same email to unlock everything."}</p>
                {!data?.hasAccess && <a href={CHECKOUT} target="_blank" rel="noreferrer" className={cn(btn, "mt-6 bg-nav-foreground text-nav")}>GET ACCESS</a>}
              </Card>
              <Card title="Discord">
                <p className="text-sm text-nav-muted">Join our server to get help, share results and hear about new workflows first.</p>
                <a href={DISCORD} target="_blank" rel="noreferrer" className={cn(btn, "mt-6 self-start bg-nav-foreground text-nav")}>JOIN DISCORD</a>
              </Card>
              <Card title="Account">
                <p className="text-xs font-bold tracking-[0.14em] text-nav-muted">EMAIL</p>
                <p className="mt-1 break-all font-semibold">{email}</p>
                <Link to="/archive" className={cn(btn, "mt-6 self-start border border-nav-border hover:bg-nav")}>BROWSE ARCHIVE</Link>
              </Card>
            </div>
          ) : !data?.hasAccess ? (
            <div className="rounded-2xl border border-nav-border bg-nav-pill p-10 text-center">
              <Lock className="mx-auto h-8 w-8 text-nav-muted" strokeWidth={1.5} />
              <p className="mt-4 text-lg font-bold">{active.label} is for members</p>
              <p className="mt-2 text-sm text-nav-muted">Buy with this same email on Whop and it unlocks automatically.</p>
              <a href={CHECKOUT} target="_blank" rel="noreferrer" className={cn(btn, "mt-6 bg-nav-foreground text-nav")}>GET ACCESS — {VAULT_PRICING.symbol}{VAULT_PRICING.price}</a>
            </div>
          ) : (
            <div className="rounded-2xl border border-nav-border bg-nav-pill p-10 text-center">
              <active.icon className="mx-auto h-8 w-8 text-nav-muted" strokeWidth={1.5} />
              <p className="mt-4 text-lg font-bold">{active.label}</p>
              <p className="mt-2 text-sm text-nav-muted">Coming soon — content for this section will appear here.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
