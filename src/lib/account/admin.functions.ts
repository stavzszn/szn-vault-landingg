import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const accessSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  sendEmail: z.boolean().default(false),
});

export const grantManualAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => accessSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: adminRole } = await context.supabase
      .from("user_roles")
      .select("id")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!adminRole) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("licenses")
      .select("id")
      .ilike("email", (await import("./access.server")).escapeLike(data.email))
      .eq("status", "active")
      .limit(1);
    if (existing?.length) return { granted: false, emailed: false };

    const purchaseId = `manual-${crypto.randomUUID()}`;
    const { grantAccess, sendAccessEmail } = await import("./access.server");
    const granted = await grantAccess(data.email, purchaseId);
    const emailed = granted && data.sendEmail ? await sendAccessEmail(data.email, purchaseId) : false;
    return { granted, emailed };
  });
