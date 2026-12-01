import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  SIGNUP_WINDOW_MS,
  licenceRedemptionError,
  signupIsRateLimited,
} from "./licence-rules";

type Input = { email: string; licenseKey: string; password: string };

async function logAttempt(email: string, ip: string | null, success: boolean) {
  await supabaseAdmin.from("signup_attempts").insert({ email, ip, success });
}

export async function redeemLicenceSignup(
  { email, licenseKey, password }: Input,
  ip: string | null,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const since = new Date(Date.now() - SIGNUP_WINDOW_MS).toISOString();
  const { count } = await supabaseAdmin
    .from("signup_attempts")
    .select("id", { count: "exact", head: true })
    .eq("email", email)
    .eq("success", false)
    .gte("created_at", since);
  if (signupIsRateLimited(count ?? 0)) {
    return { ok: false, error: "Too many attempts. Try again in 15 minutes." };
  }

  const { data: licence } = await supabaseAdmin
    .from("licenses")
    .select("id, email, status, claimed_at")
    .eq("key", licenseKey)
    .maybeSingle();
  const problem = licenceRedemptionError(licence, email);
  if (problem) {
    await logAttempt(email, ip, false);
    return { ok: false, error: problem };
  }

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (createError || !created.user) {
    await logAttempt(email, ip, false);
    const exists = createError?.message.toLowerCase().includes("already");
    return {
      ok: false,
      error: exists ? "An account with this email already exists. Sign in instead." : "Could not create the account.",
    };
  }

  const { error: claimError } = await supabaseAdmin.rpc("claim_license", {
    _email: email,
    _key: licenseKey,
    _user_id: created.user.id,
  });
  if (claimError) {
    console.error("claim_license failed", claimError.message);
    await supabaseAdmin.auth.admin.deleteUser(created.user.id);
    await logAttempt(email, ip, false);
    return { ok: false, error: "This licence key could not be redeemed." };
  }

  await logAttempt(email, ip, true);
  return { ok: true };
}
