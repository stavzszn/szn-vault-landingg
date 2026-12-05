import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, Captions, GraduationCap, House, LibraryBig, Lock, ShieldCheck, WandSparkles, Workflow, type LucideIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccess } from "@/lib/account/access.functions";
import { canOpenDashboardTab, type DashboardTab } from "@/lib/account/dashboard-rules";
import { VAULT_PRICING } from "@/lib/pricing";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CoursePanel } from "@/components/account/CoursePanel";
import { WorkflowsPanel } from "@/components/account/WorkflowsPanel";
import { PromptLibraryPanel } from "@/components/account/PromptLibraryPanel";
import { GuidesPanel } from "@/components/account/GuidesPanel";
import { StudioPanel } from "@/components/account/StudioPanel";
import { cn } from "@/lib/utils";

const TABS: { id: DashboardTab; label: string; icon: LucideIcon }[] = [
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
  validateSearch: (search: Record<string, unknown>): { tab?: string } => typeof search["tab"] === "string" ? { tab: search["tab"] } : {},
  head: () => ({
    meta: [
      { title: "Account — SZNVAULT" },
      { name: "description", content: "Access your SZNVAULT course, workflows, prompts, guides and studios." },
      { property: "og:title", content: "Account — SZNVAULT" },
      { property: "og:description", content: "Your SZNVAULT member dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function Card({ title, badge, children }: { title: string; badge?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-7">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {badge}
      </div>
      {children}
    </div>
  );
}

const btn = "inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-bold tracking-[0        em] transition-opacity hover:opacity-85";

function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { tab = "home" } = Route.useSearch();
  const active = TABS.find((item) => item.id === tab) ?? TABS[0]!;
  const fetchAccess = useServerFn(getMyAccess);
  const { data, isLoading } = useQuery({ queryKey: ["account", "access"], queryFn: () => fetchAccess() });
  const email = data?.email ?? "";
  const raw = email.split("@")[0]?.replace(/[^a-zA-Z]/g, "") ?? "";
  const name = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "there";
  const allowed = canOpenDashboardTab(active.id, !!data?.hasAccess);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="dashboard-theme min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-[1400px] px-5 py-14 sm:px-[52px]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary text-xl font-bold text-primary-foreground">{name.charAt(0)}</span>
            <h1 className="truncate text-4xl font-extrabold tracking-tight sm:text-6xl">Hi, {name}.</h1>
          </div>
          <button onClick={signOut} className="shrink-0 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">Sign out</button>
        </div>

        <nav className="mt-10 flex gap-1 overflow-x-auto border-b border-border" aria-label="Account sections">
          {TABS.map((item) => (
            <Link
              key={item.id}
              to="/account"
              search={item.id === "home" ? {} : { tab: item.id }}
              className={cn(
                "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                item.id === active.id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" strokeWidth={1.75} />
              {item.label}
            </Link>
          ))}
          {data?.isAdmin && (
            <Link to="/admin" className="-mb-px flex shrink-0 items-center gap-2 border-b-2 border-transparent px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
              Admin
            </Link>
          )}
        </nav>

        <div className="mt-8">
          {isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : active.id === "home" ? (
            <div className="grid gap-5 md:grid-cols-3">
              <Card title="Membership" badge={<span className={cn("rounded-full px-3 py-1 text-xs font-bold", data?.hasAccess ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground")}>{data?.hasAccess ? "Active" : "Basic"}</span>}>
                <p className="mt-2 flex items-end gap-2"><span className="text-7xl font-extrabold tracking-tight">{VAULT_PRICING.symbol}{VAULT_PRICING.price}</span><span className="mb-2 text-sm text-muted-foreground">one-time</span></p>
                <p className="mt-3 text-sm text-muted-foreground">{data?.hasAccess ? "Lifetime access to every workflow and update." : "Buy with this same email to unlock everything."}</p>
                {!data?.hasAccess && <a href={CHECKOUT} target="_blank" rel="noreferrer" className={cn(btn, "mt-6 bg-primary text-primary-foreground")}>GET ACCESS</a>}
              </Card>
              <Card title="Discord">
                <p className="text-sm text-muted-foreground">Join our server to get help, share results and hear about new workflows first.</p>
                <a href={DISCORD} target="_blank" rel="noreferrer" className={cn(btn, "mt-6 self-start bg-primary text-primary-foreground")}>JOIN DISCORD</a>
              </Card>
              <Card title="Account">
                <p className="text-xs font-bold tracking-[0.14em] text-muted-foreground">EMAIL</p>
                <p className="mt-1 break-all font-semibold">{email}</p>
                <Link to="/archive" className={cn(btn, "mt-6 self-start border border-border hover:bg-accent")}>BROWSE ARCHIVE</Link>
              </Card>
            </div>
          ) : !allowed ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center">
              <Lock className="mx-auto h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
              <p className="mt-4 text-lg font-bold">{active.label} is for members</p>
              <p className="mt-2 text-sm text-muted-foreground">Buy with this same email on Whop and it unlocks automatically.</p>
              <a href={CHECKOUT} target="_blank" rel="noreferrer" className={cn(btn, "mt-6 bg-primary text-primary-foreground")}>GET ACCESS — {VAULT_PRICING.symbol}{VAULT_PRICING.price}</a>
            </div>
          ) : active.id === "course" ? (
            <CoursePanel />
          ) : active.id === "workflows" ? (
            <WorkflowsPanel />
          ) : active.id === "prompts" ? (
            <PromptLibraryPanel />
          ) : active.id === "guides" ? (
            <GuidesPanel />
          ) : active.id === "prompt-studio" ? (
            <StudioPanel kind="prompt-studio" title="Prompt Studio" />
          ) : (
            <StudioPanel kind="caption-studio" title="Caption Studio" />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
