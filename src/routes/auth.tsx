import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { AuthPanel } from "@/components/account/AuthPanel";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { mode?: "signup" | "signin" } =>
    s["mode"] === "signup" ? { mode: "signup" } : {},
  head: () => ({ meta: [{ title: "Login — SZNVAULT" }] }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  return (
    <div className="flex min-h-dvh flex-col bg-nav text-nav-foreground">
      <Navbar />
      <AuthPanel initialMode={mode ?? "signin"} />
    </div>
  );
}
