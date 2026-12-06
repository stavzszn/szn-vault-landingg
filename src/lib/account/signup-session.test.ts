import { test } from "node:test";
import { strict as assert } from "node:assert";
import { requestHandler } from "@tanstack/start-server-core/request-response";
import { getSignupAttemptKey } from "./signup-session.server";

// Only a test fixture, never the app's stored encryption secret.
const fixture = "test-only-signup-session-password-".repeat(3);
const handle = requestHandler(async () => Response.json({ key: await getSignupAttemptKey() }));

async function attempt(headers: Record<string, string> = {}) {
  const response = await handle(new Request("https://sznvault.com/", { headers }), {});
  const body = await response.json() as { key: string };
  const cookie = response.headers.get("set-cookie");
  return { key: body.key, cookie };
}

test("sign-up blocking uses verified sessions, not spoofable headers", async () => {
  const previous = process.env["SIGNUP_SESSION_SECRET"];
  process.env["SIGNUP_SESSION_SECRET"] = fixture;
  try {
    const victim = await attempt({ "x-forwarded-for": "203.0.113.1" });
    assert.match(victim.key, /^signup-session:[0-9a-f-]{36}$/);
    assert.ok(victim.cookie);
    assert.match(victim.cookie, /HttpOnly/i);
    assert.match(victim.cookie, /Secure/i);
    assert.match(victim.cookie, /SameSite=None/i);
    const cookie = victim.cookie.split(";")[0];
    assert.ok(cookie);

    const returning = await attempt({ cookie, "x-forwarded-for": "203.0.113.2" });
    assert.equal(returning.key, victim.key, "changing headers cannot evade the existing session limit");

    for (let i = 0; i < 20; i++) {
      const attacker = await attempt({
        "x-forwarded-for": "203.0.113.1",
        "x-real-ip": "203.0.113.1",
        "cf-connecting-ip": "203.0.113.1",
        "x-szn-signup-session": cookie.slice(cookie.indexOf("=") + 1),
      });
      assert.notEqual(attacker.key, victim.key, "spoofed victim headers cannot select victim attempts");
    }

    const forged = await attempt({ cookie: `szn-signup=${victim.key}` });
    assert.notEqual(forged.key, victim.key, "knowing an identifier cannot forge an encrypted cookie");
    const tampered = await attempt({ cookie: `${cookie}tampered` });
    assert.notEqual(tampered.key, victim.key, "modified cookies cannot select victim attempts");
  } finally {
    if (previous === undefined) delete process.env["SIGNUP_SESSION_SECRET"];
    else process.env["SIGNUP_SESSION_SECRET"] = previous;
  }
});