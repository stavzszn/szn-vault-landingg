import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getStudioDocument = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.enum(["prompt-studio", "caption-studio"]).parse(input))
  .handler(async ({ data, context }) => {
    const { data: auth } = await context.supabase.auth.getUser();
    if (!auth.user) throw new Error("Unauthorized");
    const { resolveAccess } = await import("./access.server");
    const allowed = await resolveAccess(auth.user.id, auth.user.email, !!auth.user.email_confirmed_at);
    if (!allowed) throw new Error("Membership required");
    const { getStudioDocument: readDocument } = await import("./studios.server");
    return readDocument(data);
  });
