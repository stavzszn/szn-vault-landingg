# Import only the SZN VAULT account system

## Scope

Source: [SZN VAULT](/projects/864f4c2f-86ef-474e-b84b-ca056181c50f).

- Keep this site's landing page at `/` as the public homepage. Keep its archive, pricing, legal pages, logo, and visual style.
- Add sign-up with purchase email, a single-use licence key, and a password; sign-in uses email and password, as in the source project.
- Retain the existing account profile data, as requested. The inspected profile table holds account ID, email, licence association, and timestamps.
- Add a minimal signed-in account page showing the user's own licence status and a sign-out control. Replace the source's post-login course destination with this page.
- Bring over the licence generation/redemption behavior, Whop purchase notifications, and licence email template. Update the email's account-creation link to this site's `/auth` page.
- Do **not** import the course, downloadable workflows, prompt library, guides, studios, sidebar, or admin pages. Existing public workflow previews on this landing site stay unchanged.

## Shared database: manual connection required

The source code points to project **`cbnycithejmmsnjrasqx`**, at `https://cbnycithejmmsnjrasqx.supabase.co`.

To connect that same existing project, open this project's **Settings → General → External Supabase → Connect** and choose it. This connection cannot be made from chat. Do not provision a replacement database.

Sharing the existing project means existing accounts and licences are reused in place, not copied. Changes to those records affect both apps. No database reset, full migration replay, content import, role changes, or deletion of the source app's data is included. The snapshot shows code and migrations, not the live database; verify the actual schema after connection.

## Reconnection checklist

### Secrets and connection settings

| Setting | Action |
| --- | --- |
| `SUPABASE_URL` | Set through the connection to the shared project's URL above. |
| `SUPABASE_PUBLISHABLE_KEY` / browser public key | Use the shared project's publishable/anon key; prefer the connection-generated configuration. |
| `SUPABASE_SERVICE_ROLE_KEY` | Required server-only for licence issuance and account creation. Verify the connection supplies it; otherwise enter it securely. Never expose it in browser settings. |
| `WHOP_WEBHOOK_SECRET` | Reconnect the signing secret for the chosen Whop notification endpoint through a secure form, after the endpoint is published. |
| `LOVABLE_API_KEY` | Already present here and managed by Lovable. Use this project's key, **not** the source project's key. |
| `LOVABLE_SEND_URL` | The source supports an optional email-service override. Only reconnect if the source used a deliberate override; its value has not been inspected. |

Only `LOVABLE_API_KEY` and the managed `LOVABLE_CRON_SECRET` are currently listed here. Cron is not part of this import. No external service connectors are currently linked. The Whop handler uses a signing secret, not a Whop API key; the email uses Lovable email, not a Resend key or SMTP password.

### Authentication

- Verify email/password sign-in is enabled on the shared project. Do not change confirmation settings silently.
- The source creates purchase-backed accounts with email already confirmed. Preserve this existing behavior only for successful licence redemption; do not introduce unrestricted public signup.
- Preserve existing account profiles and licence ownership. Check the current profile-creation mechanism before adding any trigger, to avoid duplicate profile creation or changing the other app's behavior.
- Keep the existing auth site URL unless a separate change is approved. Add this site's approved callback URLs to the allowed redirect list where needed; retain the source app's URLs.

### Whop purchase handling

- Proposed new URL: `https://sznvault.com/api/public/webhooks/whop` — **not deployed yet**.
- Keep the existing checkout `https://whop.com/checkout/plan_Bo8NofFDjnPco` and verify the Whop plan belongs to the intended product.
- If moving purchase handling here, switch the existing Whop endpoint only after this one is published and tested. Do not run both licence-issuing endpoints for the same purchase stream without a proven shared deduplication strategy.
- Confirm the successful-payment/membership notification format with a Whop test event. Configure the post-purchase destination as `https://sznvault.com/welcome` only at the approved cutover.
- Keep the old endpoint available until the new purchase and email flow is verified.

### Licence email

The source email configuration specifies:

- Verified sending domain: **`notify.vault.sznvault.com`**.
- Visible sender: **`SZN VAULT <noreply@vault.sznvault.com>`**.
- Subject: **Your SZN VAULT access key**.
- Existing account link: `https://vault.sznvault.com/auth`; change the imported template to `https://sznvault.com/auth?mode=signup`.

Verify whether the existing sender domain can authorize sends from this project. The source code does not prove that it is currently verified or shareable. Do not remove its existing delegation or DNS records. If it cannot be shared, ask before setting up a separate sender subdomain; use the exact DNS records supplied by the email setup, not guessed records. Auth confirmation/reset emails are separate from this purchase licence email; retain their existing provider settings.

### Website domains

- Keep this site's `sznvault.com`, `www.sznvault.com`, and `sznlanding.lovable.app` settings.
- Do not move `vault.sznvault.com` from the source app or redirect it as part of this import.
- No website DNS change is planned. Verify the new email and purchase URLs after publishing; changing preview code alone does not deploy the Whop endpoint.

## Implementation and safety

- Rebuild login/session handling using this project's managed authentication integration rather than copying the other project's token-storage code.
- Use the existing `licenses`, `profiles`, `signup_attempts`, and `claim_license` structures after checking the shared schema. Import no content migrations or admin tools.
- Preserve compatibility with existing short and long licence keys, one-time redemption, purchase-email matching, and signup attempt limits.
- The inspected Whop handler lacks a timestamp replay window, does not filter the purchased plan, can use different identifiers for related payment/membership events, and acknowledges failed email delivery. Address these within the imported purchase flow: verified signatures with freshness checks, approved-product filtering, durable purchase deduplication, and retryable email delivery. Use a maintained webhook verification library.
- Any required shared-database schema change gets a separate approval before execution. Prefer existing structures and do not alter the source app's security policies as part of this approval.

## Verification

Add focused tests for licence rules, signup limits, invalid/replayed purchase notifications, duplicate purchases, and email failures. With the shared connection available, verify a controlled test purchase → one licence → delivered email → signup → licence read-back → login → sign-out. Do not charge a live purchase or create test records in the shared database without approval. Check the landing page and account pages on phone and desktop.

## Approval boundary

Approval allows the account-only implementation above. It does **not** authorize changing shared database structures, moving domains, modifying the source project, changing auth confirmation policy, or switching live Whop notifications. Those changes require a separate approval when their exact impact is known.