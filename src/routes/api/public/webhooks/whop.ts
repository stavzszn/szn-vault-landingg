import { createFileRoute } from "@tanstack/react-router";
import { extractPurchase, verifyWhopSignature } from "@/lib/account/whop-rules";

export const Route = createFileRoute("/api/public/webhooks/whop")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["WHOP_WEBHOOK_SECRET"];
        if (!secret) return new Response("Not configured", { status: 503 });
        const raw = await request.text();
        if (raw.length > 200_000) return new Response("Too large", { status: 413 });
        if (!verifyWhopSignature(raw, request.headers, secret)) return new Response("Invalid signature", { status: 401 });
        let payload: unknown;
        try { payload = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }
        const purchase = extractPurchase(payload);
        if (!purchase) return new Response("ignored");
        const { grantAccess, sendAccessEmail } = await import("@/lib/account/access.server");
        try {
          await grantAccess(purchase.email, purchase.purchaseId);
          // Sent on retries too; the idempotency key stops duplicates. A failure makes Whop retry.
          await sendAccessEmail(purchase.email, purchase.purchaseId);
        } catch (e) {
          console.error("[whop] failed", e);
          return new Response("Retry", { status: 500 });
        }
        return new Response("ok", { headers: { "cache-control": "no-store" } });
      },
    },
  },
});
