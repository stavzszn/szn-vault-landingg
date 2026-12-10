import { test } from "node:test";
import { strict as assert } from "node:assert";
import { isSignupSessionLimited, signUpSchema, signupConfirmationEmailKey } from "./auth-rules";

const valid = { email: "Buyer@Example.com", password: "a-safe-password" };

test("sign-up normalizes the buyer email", () => {
  assert.equal(signUpSchema.parse(valid).email, "buyer@example.com");
});

test("sign-up requires at least 8 password characters", () => {
  assert.equal(signUpSchema.safeParse({ ...valid, password: "1234567" }).success, false);
});

test("sign-up rejects control characters used for log injection", () => {
  assert.equal(signUpSchema.safeParse({ ...valid, password: "safe-pass\nFORGED" }).success, false);
});

test("sign-up rejects malformed email input", () => {
  assert.equal(signUpSchema.safeParse({ ...valid, email: "buyer@example.com,admin@example.com" }).success, false);
});

test("a sign-up session can make fewer than 20 attempts", () => {
  assert.equal(isSignupSessionLimited(19), false);
});

test("a sign-up session is blocked from its twentieth attempt onward", () => {
  assert.equal(isSignupSessionLimited(20), true);
  assert.equal(isSignupSessionLimited(21), true);
});

test("a regenerated confirmation link gets a fresh email delivery key", () => {
  const first = signupConfirmationEmailKey("user-1", "confirmation-token-1");
  const retry = signupConfirmationEmailKey("user-1", "confirmation-token-2");
  assert.notEqual(retry, first);
});

test("retrying the same confirmation link keeps its delivery key stable", () => {
  const first = signupConfirmationEmailKey("user-1", "confirmation-token-1");
  assert.equal(signupConfirmationEmailKey("user-1", "confirmation-token-1"), first);
});
