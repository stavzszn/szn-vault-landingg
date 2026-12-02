import { createHmac, timingSafeEqual } from "node:crypto";

// Whop purchase rules, pure so they can be tested without the network.
export const WHOP_PLAN_ID = "plan_Bo8NofFDjnPco";
export const GRANT_EVENTS = new Set(["payment.succeeded", "membership.went_valid", "membership.activated"]);
export const MAX_WEBHOOK_AGE_S = 5 * 60;

function eq(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Standard Webhooks signature (used by Whop) with a freshness window against replays. */
export function verifyWhopSignature(raw: string, headers: Headers, secret: string, nowS = Math.floor(Date.now() / 1000)): boolean {
  const id = headers.get("webhook-id"), ts = headers.get("webhook-timestamp"), sig = headers.get("webhook-signature");
  if (!id || !ts || !sig) return false;
  const t = Number(ts);
  if (!Number.isFinite(t) || Math.abs(nowS - t) > MAX_WEBHOOK_AGE_S) return false;
  const bare = secret.replace(/^(whsec_|ws_)/, "");
  const keys = [Buffer.from(secret), Buffer.from(bare, "base64")].filter((k) => k.length);
  const expected = keys.map((k) => createHmac("sha256", k).update(`${id}.${ts}.${raw}`).digest("base64"));
  return sig.split(" ").map((p) => p.replace(/^v1,/, "")).some((p) => expected.some((e) => eq(p, e)));
}

const str = (v: unknown) => (typeof v === "string" && v.length > 0 && v.length < 500 ? v : null);
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

export type Purchase = { email: string; purchaseId: string };

/** Returns the buyer for a granting event on our plan, or null to ignore. */
export function extractPurchase(payload: unknown): Purchase | null {
  const p = obj(payload);
  const event = str(p["type"]) ?? str(p["action"]) ?? "";
  if (!GRANT_EVENTS.has(event)) return null;
  const d = obj(p["data"]);
  const plan = str(d["plan_id"]) ?? str(obj(d["plan"])["id"]);
  if (plan !== WHOP_PLAN_ID) return null;
  const email = str(obj(d["user"])["email"]) ?? str(d["user_email"]) ?? str(d["email"]);
  // Membership id is shared by payment and membership events, so one purchase grants once.
  const purchaseId = str(d["membership_id"]) ?? str(obj(d["membership"])["id"]) ?? str(d["id"]);
  if (!email || !purchaseId) return null;
  return { email: email.trim().toLowerCase(), purchaseId };
}
