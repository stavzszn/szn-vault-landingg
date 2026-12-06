import { createServerFn } from "@tanstack/react-start";
import {
  SIGNUP_EMAIL_LIMIT,
  SIGNUP_IP_LIMIT,
  SIGNUP_WINDOW_MS,
  signUpSchema,
} from "./auth-rules";

type SignUpResult = { ok: true } | { ok: false; error: string };

export const signUpAccount = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => signUpSchema.parse(data))
  .handler(async ({ data }): Promise<SignUpResult> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");

    const forwarded = getRequest().headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
    const ip = forwarded.slice(0, 100).replace(/[^a-zA-Z0-9:.-]/g, "") || null;
    const since = new Date(Date.now() - SIGNUP_WINDOW_MS).toISOString();

    const recordAttempt = (success: boolean) =>
      supabaseAdmin.from("signup_attempts").insert({ email: data.email, ip, success });

    const [emailAttempts, ipAttempts] = await Promise.all([
      supabaseAdmin
        .from("signup_attempts")
        .select("id", { count: "exact", head: true })
        .eq("email", data.email)
        .gte("created_at", since),
      ip
        ? supabaseAdmin
            .from("signup_attempts")
            .select("id", { count: "exact", head: true })
            .eq("ip", ip)
            .gte("created_at", since)
        : Promise.resolve({ count: 0 }),
    ]);

    if ((emailAttempts.count ?? 0) >= SIGNUP_EMAIL_LIMIT || (ipAttempts.count ?? 0) >= SIGNUP_IP_LIMIT) {
      await recordAttempt(false);
      return { ok: false, error: "Too many sign-up attempts. Please try again in an hour." };
    }

    const generateSignupLink = () =>
      supabaseAdmin.auth.admin.generateLink({
        type: "signup",
        email: data.email,
        password: data.password,
        options: { redirectTo: "https://sznvault.com/account" },
      });

    const { data: linkData, error } = await generateSignupLink();

    // An existing account (confirmed or not) gets the same neutral answer as a
    // new sign-up, so the form never reveals which emails are registered and
    // never touches another person's account.
    if (error && (error.code === "user_already_exists" || error.code === "email_exists" || error.message.toLowerCase().includes("already registered"))) {
      await recordAttempt(false);
      return { ok: true };
    }

    if (error || !linkData.properties?.action_link || !linkData.user?.id) {
      console.error("Sign-up link generation failed", error?.code ?? "missing_link");
      await recordAttempt(false);
      return { ok: false, error: "Could not create the account. Please try again." };
    }

    const userId = linkData.user.id;
    try {
      const result = await sendTemplateEmail("signup", data.email, {
        templateData: {
          siteName: "SZNVAULT",
          siteUrl: "https://sznvault.com",
          recipient: data.email,
          confirmationUrl: linkData.properties.action_link,
        },
        idempotencyKey: `signup-${userId}`,
      });
      if (!result.sent) throw new Error("recipient_suppressed");
    } catch (sendError) {
      console.error("Confirmation email failed", sendError instanceof Error ? sendError.message : "unknown");
      // Do not leave an account that cannot be confirmed or signed in.
      await supabaseAdmin.auth.admin.deleteUser(userId);
      await recordAttempt(false);
      return { ok: false, error: "Could not send the confirmation email. Please try again." };
    }

    await recordAttempt(true);
    return { ok: true };
  });
