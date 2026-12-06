<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep workflow before/after comparisons in the landing Workflows component using native range inputs so dragging, touch, and keyboard control share one value.
- Use the shared Tabs controls for the landing workflow showcase and render media at its natural aspect ratio; this keeps keyboard navigation accessible and examples uncropped.
- Keep the character-replacement showcase in its own landing component using existing paired clips and one native range value; this keeps the comparison synchronized and accessible.
- Use the shared pricing values in src/lib/pricing.ts for displayed prices and structured offers so purchase amounts cannot drift between them.
- Scope hero phone adjustments to its named CSS hooks below the mobile breakpoint so the desktop composition stays unchanged.
- Keep the archive photo collection separate from the workflow catalog using shared Tabs; show workflow cards with explicit example labels until real workflow screenshots are supplied.
- Keep Content archive photos and clips in their own collection, independent of landing gallery photos, so archive replacements do not change other sections.
- Use the shared workflow-preview color token for every archive workflow media frame so backgrounds remain consistent without per-item styling.
- Reuse the existing connected account and content database without replaying source migrations; member content and private files use existing RLS, and admin mutations require the existing user_roles admin role.
- Access is per purchase email: the Whop webhook (src/routes/api/public/webhooks/whop.ts) records a row in the shared licenses table (hidden internal key, whop_order_id = membership id); access needs a confirmed email matching an active row, checked server-side, so the other SZN VAULT app keeps working without schema changes.
- Sign-up attempt limits use an encrypted server-issued session and namespaced keys in the existing attempt table, never caller-supplied forwarding headers or emails, so attackers cannot block another network or buyer; this session does not grant account or content access.
