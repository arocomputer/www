# To-dos

Open operational items (mostly Google Workspace / email). Code-side work is
tracked on the PRs; this is the stuff that lives in dashboards and admin
consoles.

## Google Workspace

- [ ] **Create the `security@intuitum.xyz` Google Group** (free — a Group is
      not a paid seat). `/report-vulnerability` currently routes reports to the
      monitored `hi@` mailbox, so the public disclosure path works. Once this
      group exists, switch the page to advertise `security@` directly.
      - Admin console → Directory → Groups → Create group
      - Name `Security`, email `security@intuitum.xyz`
      - Add **`hi@intuitum.xyz` as the member** (that's where reports land)
      - Group settings → posting: **anyone on the web can post** (external
        researchers must be able to email it; the default blocks them)
- [ ] **Label security mail in `hi@`'s Gmail** so reports are visibly
      separated: Gmail (signed in as `hi@`) → Settings → Filters → new filter
      `to:(security@intuitum.xyz)` → apply label **Security** (create the
      label). Optionally also star / never-spam.

## Email / Resend

- [ ] **Nothing to create for `noreply@intuitum.xyz`** — it's a send-only
      identity on the verified domain (no mailbox, no cost), already working
      as `CONTACT_FROM` (verified end-to-end). Just remember the rule:
      **`noreply@` is for system/transactional mail only.** Real outreach
      (sales, follow-ups, anything expecting a reply) sends from a monitored
      mailbox (`hi@` or `fischer@`) instead.
- [ ] **Before the first marketing/broadcast send:** create a **Segment** in
      the Resend dashboard for the list (segments replaced the deprecated
      "audiences"), and call `unsubscribeHeaders(email)` /
      `unsubscribeUrl(email)` from `src/lib/unsubscribe.ts` in the send path.
      All env (`UNSUBSCRIBE_SECRET`, `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`)
      is already set in Vercel.

## Site

- [ ] **Promote `preview` → `main`** once the current preview batch is ready
      (PR #21 is already merged into `preview`).
- [ ] **Counsel review of the legal pages** (Terms, Privacy, DPA, AUP) — the
      published copy is a professional draft.
- [ ] **Wire the "Solo" section** — the sidebar Solo button's `/#solo` anchor
      is intentionally stale until the section (parked in `src/drafts/`)
      ships.
