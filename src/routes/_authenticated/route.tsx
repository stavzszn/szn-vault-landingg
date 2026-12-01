import { Outlet, createFileRoute, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { AuthPanel } from "@/components/account/AuthPanel";

export const Route = createFileRoute("/_authenticated")({
  staticData: { sitemap: "exclude-subtree" },
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    return { signedIn: !!data.user };
  },
  component: Gate,
});

function Gate() {
  const { signedIn } = Route.useRouteContext();
  const router = useRouter();
  if (signedIn) return <Outlet />;
  return (
    <div className="flex min-h-dvh flex-col bg-nav text-nav-foreground">
      <Navbar />
      <AuthPanel afterAuth={() => void router.invalidate()} />
    </div>
  );
}
