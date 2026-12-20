import { test } from "node:test";
import { strict as assert } from "node:assert";
import { canOpenAdminArea, canOpenDashboardTab, shouldSendAccessEmail } from "./dashboard-rules";

test("a purchaser can open the course", () => {
  assert.equal(canOpenDashboardTab("course", true), true);
});

test("a basic account cannot open the course", () => {
  assert.equal(canOpenDashboardTab("course", false), false);
});

test("a basic account can open the home tab", () => {
  assert.equal(canOpenDashboardTab("home", false), true);
});

test("an admin can open the admin area", () => {
  assert.equal(canOpenAdminArea("admin"), true);
});

test("an ordinary user cannot open the admin area", () => {
  assert.equal(canOpenAdminArea("user"), false);
});

test("a missing role cannot open the admin area", () => {
  assert.equal(canOpenAdminArea(null), false);
});

test("a manual access email is sent only to an address with a confirmed account", () => {
  assert.equal(shouldSendAccessEmail({ granted: true, requested: true, recipientHasConfirmedAccount: true }), true);
  assert.equal(shouldSendAccessEmail({ granted: true, requested: true, recipientHasConfirmedAccount: false }), false);
  assert.equal(shouldSendAccessEmail({ granted: true, requested: false, recipientHasConfirmedAccount: true }), false);
  assert.equal(shouldSendAccessEmail({ granted: false, requested: true, recipientHasConfirmedAccount: true }), false);
});
