import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { resolveAccess } from "./access.server";

export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.auth.getUser();
    const user = data.user;
    if (!user) return { hasAccess: false, email: "" };
    const hasAccess = await resolveAccess(user.id, user.email, !!user.email_confirmed_at);
    return { hasAccess, email: user.email ?? "" };
  });
