import { supabaseAdmin } from "@/integrations/supabase/client.server";

// Access rows live in the shared `licenses` table so the other SZN VAULT app keeps working.
// The key column is required there, so an internal key is generated; buyers never see it.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function internalKey() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return "SZN" + Array.from(b, (x) => ALPHABET[x % ALPHABET.length]).join("");
}

/** Grants access to a buyer's email once per Whop purchase. Returns true when newly granted. */
export async function grantAccess(email: string, purchaseId: string): Promise<boolean> {
  const { data: existing } = await supabaseAdmin.from("licenses").select("id").eq("whop_order_id", purchaseId).maybeSingle();
  if (existing) return false;
  for (let i = 0; i < 5; i++) {
    const { error } = await supabaseAdmin.from("licenses").insert({ key: internalKey(), email, whop_order_id: purchaseId, source: "whop" });
    if (!error) return true;
    if (error.code !== "23505") throw error;
    if (error.message.includes("whop_order_id")) return false;
  }
  throw new Error("Could not record access");
}

/** Escapes LIKE wildcards so an email only matches itself (case-insensitively). */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/** Whether a signed-in, email-confirmed user has access; links unclaimed purchases to them. */
export async function resolveAccess(userId: string, email: string | undefined, confirmed: boolean): Promise<boolean> {
  const { data: role } = await supabaseAdmin.from("user_roles").select("id").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (role) return true;
  if (!email || !confirmed) return false;
  const { data: rows } = await supabaseAdmin.from("licenses").select("id, claimed_by").ilike("email", escapeLike(email)).eq("status", "active");
  if (!rows?.length) return false;
  const unclaimed = rows.filter((r) => !r.claimed_by).map((r) => r.id);
  if (unclaimed.length) {
    await supabaseAdmin.from("licenses").update({ claimed_by: userId, claimed_at: new Date().toISOString() }).in("id", unclaimed).is("claimed_by", null);
  }
  return rows.some((r) => !r.claimed_by || r.claimed_by === userId);
}

export async function sendAccessEmail(email: string, purchaseId: string) {
  const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
  return sendTemplateEmail("access-granted", email, { templateData: {}, idempotencyKey: `access-granted-${purchaseId}` });
}

/** Whether this address belongs to an account whose owner confirmed it on the site. */
export async function hasConfirmedAccount(email: string): Promise<boolean> {
  const wanted = email.trim().toLowerCase();
  const perPage = 1000;
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const match = data.users.find((u) => u.email?.toLowerCase() === wanted);
    if (match) return Boolean(match.email_confirmed_at);
    if (data.users.length < perPage) return false;
  }
  return false;
}
