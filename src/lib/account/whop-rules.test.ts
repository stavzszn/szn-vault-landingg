import { test } from "node:test";
import { strict as assert } from "node:assert";
import { createHmac } from "node:crypto";
import { extractPurchase, verifyWhopSignature, WHOP_PLAN_ID } from "./whop-rules";

const secret = "test-secret";
function headers(body: string, ts: number) {
  const sig = createHmac("sha256", secret).update(`msg_1.${ts}.${body}`).digest("base64");
  return new Headers({ "webhook-id": "msg_1", "webhook-timestamp": String(ts), "webhook-signature": `v1,${sig}` });
}

test("valid fresh signature is accepted", () => {
  assert.equal(verifyWhopSignature("{}", headers("{}", 1000), secret, 1000), true);
});
test("tampered body is rejected", () => {
  assert.equal(verifyWhopSignature("{\"x\":1}", headers("{}", 1000), secret, 1000), false);
});
test("old (replayed) notification is rejected", () => {
  assert.equal(verifyWhopSignature("{}", headers("{}", 1000), secret, 1000 + 600), false);
});
test("a purchase of our plan gives access to the buyer's email", () => {
  const p = extractPurchase({ type: "payment.succeeded", data: { id: "pay_1", membership_id: "mem_1", plan: { id: WHOP_PLAN_ID }, user: { email: " Buyer@Mail.com " } } });
  assert.deepEqual(p, { email: "buyer@mail.com", purchaseId: "mem_1" });
});
test("payment and membership events for one purchase share an id", () => {
  const a = extractPurchase({ type: "payment.succeeded", data: { id: "pay_1", membership_id: "mem_1", plan_id: WHOP_PLAN_ID, user: { email: "a@b.co" } } });
  const b = extractPurchase({ type: "membership.went_valid", data: { id: "mem_1", plan_id: WHOP_PLAN_ID, user: { email: "a@b.co" } } });
  assert.equal(a?.purchaseId, b?.purchaseId);
});
test("other plans and events give no access", () => {
  assert.equal(extractPurchase({ type: "payment.succeeded", data: { id: "m", plan_id: "plan_other", user: { email: "a@b.co" } } }), null);
  assert.equal(extractPurchase({ type: "payment.failed", data: { id: "m", plan_id: WHOP_PLAN_ID, user: { email: "a@b.co" } } }), null);
});
