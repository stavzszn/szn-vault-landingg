# Account-only import: reconnection checklist

Approved source: SZN VAULT (`864f4c2f-86ef-474e-b84b-ca056181c50f`).
The public landing page and archive are unchanged. The member course, workflows, prompt library, guides, Prompt Studio, Caption Studio, and admin area now reuse the shared content tables and private storage. No source migrations were replayed.

## 1. Connect the existing account service

In this project's Settings → General → External Supabase → Connect, choose project `cbnycithejmmsnjrasqx` (`https://cbnycithejmmsnjrasqx.supabase.co`). Do not create a new database. Chat cannot perform this external connection.

Accounts, profiles, and licences will be reused in place. Do not replay source migrations or import content records. The connection must be available before creating the account pages and server handlers, so the actual schema and generated auth integration can be checked.

## 2. Verify secret names

- `SUPABASE_URL`: the shared connection URL.
- `SUPABASE_PUBLISHABLE_KEY`: the shared public key, preferably connection-managed.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only, preferably connection-managed; otherwise enter securely, never in chat or a browser variable.
- `WHOP_WEBHOOK_SECRET`: signing secret from Whop; collect only after the new callback is published and approved for cutover.
- `LOVABLE_API_KEY`: already present here and managed; do not copy the other project's key.
- `LOVABLE_SEND_URL`: optional override supported by the source; only needed if intentionally configured there.

The current secret listing contains only `LOVABLE_API_KEY` and `LOVABLE_CRON_SECRET`. Cron is not included in this import. No Whop API key, Resend key, or SMTP password is required by the inspected source flow.

## 3. Reconnect licence email

Checked November 30, 2026: `notify.vault.sznvault.com` is active, but is **not associated with this project's sender setup**. Use Lovable's email setup to associate the sender here; do not delete existing DNS delegation or disrupt the other app.

- Sender domain: `notify.vault.sznvault.com`.
- Visible From address in source: `SZN VAULT <noreply@vault.sznvault.com>`; verify the existing visible-domain setting is available here.
- Subject: `Your SZN VAULT access key`.
- Imported account link should be `https://sznvault.com/auth?mode=signup`.
- Existing auth confirmation/reset email configuration stays separate and unchanged.

## 4. Preserve website domains and auth settings

Keep `sznvault.com`, `www.sznvault.com`, and `sznlanding.lovable.app` here. Leave `vault.sznvault.com` connected to the source app. No website DNS move is planned.

Verify email/password login on the shared project. Keep the existing auth site URL and confirmation policy; add approved same-site callback URLs only where needed. Preserve licence-backed account creation and existing profiles. A shared schema or auth-policy change requires separate approval.

## 5. Whop cutover (not ready yet)

- Existing checkout: `https://whop.com/checkout/plan_Bo8NofFDjnPco`.
- Planned callback: `https://sznvault.com/api/public/webhooks/whop` — **not implemented or published yet**.
- Planned purchase return page: `https://sznvault.com/welcome` — **not implemented yet**.

Do not point Whop at these URLs yet. First implement and publish, verify the intended plan and signed purchase-event format, test one licence per purchase and retryable email sending, then separately approve switching the live callback. Avoid two independent licence issuers consuming the same purchase stream.

## Status

The shared account service and member/admin dashboard are connected. Email-based purchase access, the signed Whop webhook, and access email are implemented. Anonymous account/admin protection and access-rule tests pass; signed-in browser verification still requires the user to log in because this externally managed auth backend cannot mint a sandbox session. Live Whop cutover still requires publishing and pointing Whop at the callback.