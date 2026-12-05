import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { resolveAccess } from "./access.server";

export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.auth.getUser();
    const user = data.user;
    if (!user) return { hasAccess: false, email: "", isAdmin: false };
    const [hasAccess, { data: adminRole }] = await Promise.all([
      resolveAccess(user.id, user.email, !!user.email_confirmed_at),
      context.supabase.from("user_roles").select("id").eq("user_id", user.id).eq("role", "admin").maybeSingle(),
    ]);
    return { hasAccess, email: user.email ?? "", isAdmin: !!adminRole };
  });
