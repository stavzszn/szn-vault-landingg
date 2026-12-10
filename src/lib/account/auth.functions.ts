import { createServerFn } from "@tanstack/react-start";
import {
  SIGNUP_WINDOW_MS,
  isSignupSessionLimited,
  signUpSchema,
  signupConfirmationEmailKey,
} from "./auth-rules";

type SignUpResult = { ok: true } | { ok: false; error: string };

export const signUpAccount = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => signUpSchema.parse(data))
  .handler(async ({ data }): Promise<SignUpResult> => {
    const { getSignupAttemptKey } = await import("./signup-session.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");

    let attemptKey: string;
    try {
      attemptKey = await getSignupAttemptKey();
    } catch {
      return { ok: false, error: "Could not start sign-up securely. Please try again." };
    }
    const since = new Date(Date.now() - SIGNUP_WINDOW_MS).toISOString();

    const recordAttempt = (success: boolean) =>
      supabaseAdmin.from("signup_attempts").insert({ email: data.email, ip: attemptKey, success });

    // Never use submitted emails or forwarding headers as blocking keys.
    // Only an encrypted, server-issued session selects its own attempt rows.
    const sessionAttempts = await supabaseAdmin
          .from("signup_attempts")
          .select("id", { count: "exact", head: true })
          .eq("ip", attemptKey)
          .gte("created_at", since);

    if (sessionAttempts.error) {
      return { ok: false, error: "Could not start sign-up securely. Please try again." };
    }
    if (isSignupSessionLimited(sessionAttempts.count ?? 0)) {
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

    if (error || !linkData.properties?.action_link || !linkData.properties?.hashed_token || !linkData.user?.id) {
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
        // A fresh token means a real resend, while a repeated request for the
        // same link remains deduplicated by the email service.
        idempotencyKey: signupConfirmationEmailKey(userId, linkData.properties.hashed_token),
      });
      if (!result.sent) throw new Error("recipient_suppressed");
    } catch (sendError) {
      console.error("Confirmation email failed", sendError instanceof Error ? sendError.message : "unknown");
      // Keep the unconfirmed account: signing up again generates a fresh link
      // and must never delete an existing person's account.
      await recordAttempt(false);
      return { ok: false, error: "Could not send the confirmation email. Please try again." };
    }

    await recordAttempt(true);
    return { ok: true };
  });
