import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  LICENCE_KEY_PATTERN,
  SIGNUP_WINDOW_MS,
  licenceRedemptionError,
  licenceSignupSchema,
  signupIsRateLimited,
} from "./licence-rules";

test("existing six-character and sixteen-character licence suffixes remain supported", () => {
  assert.equal(LICENCE_KEY_PATTERN.test("SZNABC234"), true);
  assert.equal(LICENCE_KEY_PATTERN.test("SZNABCDEFGH23456789"), true);
  assert.equal(LICENCE_KEY_PATTERN.test("SZNABC23"), false);
  assert.equal(LICENCE_KEY_PATTERN.test("SZNABCDEFGH234567890"), false);
});

test("signup normalizes purchase email and licence key", () => {
  const result = licenceSignupSchema.parse({
    email: " BUYER@example.com ",
    licenseKey: " sznabc234 ",
    password: "test-only-password",
  });
  assert.equal(result.email, "buyer@example.com");
  assert.equal(result.licenseKey, "SZNABC234");
});

test("signup passwords require at least eight characters", () => {
  const input = { email: "buyer@example.com", licenseKey: "SZNABC234" };
  assert.equal(licenceSignupSchema.safeParse({ ...input, password: "1234567" }).success, false);
  assert.equal(licenceSignupSchema.safeParse({ ...input, password: "12345678" }).success, true);
});

test("a licence can only be redeemed once", () => {
  assert.notEqual(licenceRedemptionError({ email: null, status: "active", claimed_at: "2026-11-30T12:00:00Z" }, "buyer@example.com"), null);
  assert.equal(licenceRedemptionError({ email: null, status: "active", claimed_at: null }, "buyer@example.com"), null);
});

test("a revoked or missing licence cannot create an account", () => {
  assert.notEqual(licenceRedemptionError(null, "buyer@example.com"), null);
  assert.notEqual(licenceRedemptionError({ email: null, status: "revoked", claimed_at: null }, "buyer@example.com"), null);
});

test("purchase-bound licences require the same email address", () => {
  const licence = { email: "buyer@example.com", status: "active", claimed_at: null };
  assert.notEqual(licenceRedemptionError(licence, "someone@example.com"), null);
  assert.equal(licenceRedemptionError(licence, "BUYER@example.com"), null);
});

test("signup blocks at ten failed attempts within a fifteen-minute window", () => {
  assert.equal(SIGNUP_WINDOW_MS, 900_000);
  assert.equal(signupIsRateLimited(9), false);
  assert.equal(signupIsRateLimited(10), true);
});