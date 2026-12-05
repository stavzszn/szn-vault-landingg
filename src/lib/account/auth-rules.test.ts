import { test } from "node:test";
import { strict as assert } from "node:assert";
import { SIGNUP_EMAIL_LIMIT, SIGNUP_IP_LIMIT, signUpSchema } from "./auth-rules";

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

test("sign-up attempts are limited per email and network", () => {
  assert.equal(SIGNUP_EMAIL_LIMIT, 5);
  assert.equal(SIGNUP_IP_LIMIT, 20);
});
