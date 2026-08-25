# Agent guide

Marketing site for **Intuitum** (parent company of **Solo**), deployed at intuitum.xyz.
Next.js 16 (App Router), React 19, TypeScript 5 (strict), Tailwind v4 (CSS-first config).
`package.json`'s `"name": "next-stack"` is a generic scaffolding leftover — don't use it
to identify the project.

## 1. Build / typecheck / test

```bash
npm install
npm run dev          # http://localhost:3000, live-reload — this is your preview
```

| Check | Command | Notes |
| --- | --- | --- |
| Lint | `npm run lint` | eslint, flat config in `eslint.config.mjs` |
| Typecheck | `npx tsc --noEmit` | **No `npm run typecheck` script exists** — run tsc directly. Lint alone does not catch type errors. |
| Tests | — | **No test framework is configured** (no Jest/Vitest/Playwright, no `test` script). Don't invent one. Correctness is enforced by lint + strict TS + the Vercel build. |
| Build | `npm run build` | `next build` — mirrors the Vercel production build |

- `src/drafts/**` is excluded from **both** lint (`eslint.config.mjs` `globalIgnores`) and
  typecheck (`tsconfig.json` `exclude`). Changes there are invisible to both checks — hand-verify.
- Stale `.next/types` can produce phantom `tsc` errors about deleted routes. If you see
  `Cannot find module '../../src/app/.../route.js'`, `rm -rf .next` and re-run.

## 2. CI

Three required status checks gate merges into **both** `main` and `preview` (repo ruleset
"Main and preview required checks"): **`Vercel`**, **`Lint & typecheck`**, **`Secret scan`**.
All of them must be green — WORKFLOW.md's older claim that only `Vercel` is required is
out of date.

- `.github/workflows/checks.yml` — `npm ci`, `npm run lint`, `npx tsc --noEmit` on
  `ubuntu-latest`. Env-free static gate; Vercel owns the real build.
- `.github/workflows/secret-scan.yml` — Gitleaks over full history, `ubuntu-latest`.
- **Job names are load-bearing.** The ruleset matches the literal strings
  `Lint & typecheck` and `Secret scan`. Renaming a job makes its required check never
  appear, and every PR sits `BLOCKED` with all visible checks green. This has already
  happened once — see the comment in `secret-scan.yml`.
- Everything runs on GitHub-hosted runners. The self-hosted box (`linux-ci`,
  `intuitum-automation`) was decommissioned 2026-07-28; don't reintroduce those labels
  without confirming a runner is actually online, or PRs will queue forever.

## 3. Layout

| Path | What's there |
| --- | --- |
| `src/app/layout.tsx` | Root layout — fonts (`next/font/google`: Space Grotesk, Geist, Geist Mono, Source Serif 4, EB Garamond), metadata/viewport, persistent `<Header />` and `<Footer />` |
| `src/app/page.tsx` | `/` — hero only (headline + `<ParticleLogo />`). The fuller homepage is parked in drafts |
| `src/app/contact/` | `/contact` — `ContactForm.tsx` POSTs to `/api/contact` |
| `src/app/api/contact/` | Sends the contact form via Resend. Rate-limited, size-capped, honeypot. **503s cleanly if `RESEND_API_KEY` / `CONTACT_FROM` are unset** rather than pretending to send |
| `src/lib/rate-limit.ts` | Shared limiter for public endpoints — durable via Upstash REST when configured, in-process fallback otherwise |
| `src/app/api/unsubscribe/`, `src/app/unsubscribe/` | Signed unsubscribe links (`src/lib/unsubscribe.ts`, `UNSUBSCRIBE_SECRET`) |
| Legal routes | `/terms`, `/privacy`, `/dpa`, `/subprocessors`, `/acceptable-use`, `/security`, `/report-vulnerability` — all share `LegalDocument.tsx` |
| `src/components/` | `Header.tsx` (nav), `Footer.tsx`, `Logo.tsx` (mark), `Lockup.tsx` (mark + wordmark), `ParticleLogo.tsx`, `PageFrame.tsx`, `LegalDocument.tsx`, `Section.tsx` |
| `src/drafts/` | Real, working code for a future fuller site (`home-full.tsx`, `research-page.tsx`, `blog-page.tsx`) — deliberately excluded from the build graph and from lint/typecheck. **Not dead code** — staged for later rollout, don't delete casually |
| `src/app/globals.css` | Tailwind v4 CSS-first config — **no `tailwind.config.js/ts`**. All design tokens (`--color-*`, `--font-*`, `--radius`, `--ease*`, and layout vars like `--shell-w`) live in the `@theme {}` block here |
| `design.md` | The design system — kept in sync with `globals.css` 1:1. If the two disagree, the CSS wins and `design.md` is stale; fix it |

Env vars live in `.env.example`. Nothing has a database.

### The machine-readable surface

Four files describe the site to crawlers and assistants. **Adding or removing a route
means updating them**, and nothing enforces that:

| File | Keep in sync with |
| --- | --- |
| `src/app/sitemap.ts` | every indexable route (hand-listed, not globbed) |
| `public/llms.txt` | the same routes, as a curated markdown map |
| `public/robots.txt` | crawl rules; also points at the sitemap |
| `src/app/robots/page.tsx` | `/robots` — renders `public/robots.txt` verbatim, read at build time. Nothing to keep in sync by hand; don't retype the file into the page |
| `public/.well-known/security.txt` | `/report-vulnerability`; has an `Expires` date that must be renewed |

- `robots.txt` welcomes AI crawlers **by name**. A named `User-agent` group *replaces*
  the `*` group rather than merging with it, so `Disallow: /api/` is repeated in both.
  Edit one, edit the other.
- `/unsubscribe` is intentionally **not** disallowed in `robots.txt`. It sends `noindex`
  in its own metadata, and a crawler blocked by `robots.txt` never fetches the page, so
  it never sees that — which is how a URL ends up in search results with no content.
  Allowing the crawl is what keeps it out of the index. It is excluded from the sitemap.

### Public endpoints and secrets

`/api/contact` is an unauthenticated POST that sends email on our domain. The realistic
abuse isn't stealing a key — it's relaying through that endpoint until Resend suspends us
or the sending domain's reputation is burnt.

**Rate limiting is two layers, on purpose.**

1. **Vercel Firewall** is the real ceiling — a `rate_limit` custom rule on `/api/contact`.
   It blocks at the **edge, before the function is invoked**, which no in-code limiter can
   do: the flood never reaches our code, never bills compute, never touches Resend. Set
   generously (see below) so it only catches abuse.
2. **`src/lib/rate-limit.ts`** is the friendly layer, tighter and in-process. It returns
   JSON with `Retry-After`, which is what a real person double-clicking Send should get —
   the firewall's `deny` is a bare 403 block page.

- **Env vars are baked in at build time.** A variable added in the dashboard does not
  reach the runtime until the NEXT build — and everything that reads one fails open, so
  the symptom is silence. This has bitten twice: `RESEND_API_KEY` was absent for weeks
  while `/api/contact` 503'd at every visitor, and `UNSUBSCRIBE_SECRET` went missing right
  after a rotation because the redeploy raced the change. `npm run build` now prints which
  config actually reached the build; read it in the Vercel build log after any env change.
- **Never rate-limit with a module-scope `Map`.** Route handlers run in serverless
  instances: the state is per-instance, dies on cold start, and isn't shared across the
  instances Vercel spins up under load — which is exactly when the limit matters. That was
  the original bug. Use `src/lib/rate-limit.ts`.
- `UPSTASH_REDIS_REST_URL` / `_TOKEN` are **optional**. With the firewall rule in place the
  in-process fallback is fine, because it's no longer the only ceiling. Set them only if
  the firewall rule is unavailable on the plan.
- The limiter **fails open** if its backend is down — a limiter outage shouldn't take the
  contact form with it. It logs when that happens; don't let that log go unnoticed.

The firewall rule (dashboard: Project → Firewall → Custom Rules, or CLI):

```bash
vercel firewall rules add "Rate limit contact API" \
  --condition '{"type":"path","op":"eq","value":"/api/contact"}' \
  --condition '{"type":"method","op":"eq","value":"POST"}' \
  --action rate_limit \
  --rate-limit-window 600 --rate-limit-requests 20 \
  --rate-limit-keys ip --rate-limit-action deny --yes
```
- **Two Resend keys, by design.** `RESEND_API_KEY` should be *Sending access* only and
  domain-restricted, because it sits on a public endpoint. `RESEND_CONTACTS_API_KEY` needs
  contacts write and is only read by `src/lib/unsubscribe.ts`. The fallback to a single key
  works but widens the blast radius of the public one.
- Anything prefixed `NEXT_PUBLIC_` **ships to the browser**. Only `NEXT_PUBLIC_SITE_URL`
  uses it, and it's a public URL. Never put a secret behind that prefix.
- **`/api/contact` has four independent layers**, and they catch different things:
  firewall rate limit (floods, at the edge), `src/lib/rate-limit.ts` (friendly 429s),
  the `company_website` honeypot (bots that fill every field), and
  `src/lib/form-token.ts` (a signed timing token that a direct-POST script cannot forge).
  None of them is redundant — a bot that submits once from a fresh IP walks past both
  rate limits, and a headless browser walks past the honeypot.
- The timing check **fails open** when neither `FORM_TOKEN_SECRET` nor `UNSUBSCRIBE_SECRET`
  is set, so a misconfigured deploy loses the layer rather than the contact form. It does
  **not** fake success the way the honeypot does: a missing token is ambiguous, so it
  returns `retryToken` and the form mints a fresh one for the next attempt.
- **Nobody joins the marketing list without ticking the box.** `/api/contact` calls
  `src/lib/contacts.ts` only when `subscribe` is set, and the checkbox is never
  pre-ticked — our privacy policy invokes the GDPR, under which consent must be a
  positive act and a pre-ticked box is expressly not consent. Submitting the form is
  consent to be *replied to*, not to be marketed at. The opt-in is also written into the
  notification email, so consent has a record outside Resend.
- The opt-in write runs **after** the notification sends and its failure is swallowed.
  Someone trying to reach a human must not lose their message because the contacts API
  was unhappy.
- **Campaigns go through `src/lib/campaign.ts`, never a hand-rolled loop.** It filters
  out unsubscribed contacts — mailing someone who opted out is a CAN-SPAM violation and
  exactly what the custom unsubscribe flow exists to prevent, so the filter lives there
  rather than in a caller's loop where it can be forgotten. Anything not explicitly
  `unsubscribed === false` is skipped, so a renamed or missing field fails safe (send to
  nobody) rather than unsafe. It also paces sends under Resend's rate limit, because a 429
  partway through a list leaves a half-sent campaign with no clean resume.
- **Always `dryRun` first.** It resolves the recipient list and validates the template
  without sending. A campaign is the one send you cannot take back.
- **Marketing email goes through `src/lib/marketing.ts`, never a raw Resend call.** It
  attaches the RFC 8058 one-click headers and refuses to send a body that doesn't contain
  both `{{unsubscribe_url}}` and `{{postal_address}}` — CAN-SPAM §7704(a)(5) requires a
  physical postal address in commercial email, and the opt-out link does not satisfy it. The header alone doesn't satisfy CAN-SPAM — a visible opt-out link
  is required too — and "remember to include it" is the kind of thing that gets forgotten
  once and then sits in someone's inbox. It sends per recipient rather than via Resend
  Broadcasts because our unsubscribe tokens are per-recipient HMACs, and a broadcast has
  nowhere to put a per-recipient header.

## 4. Conventions

Read a couple of real components before writing new ones — don't invent conventions:

- Components are plain exported functions (`export function Foo(...)`), typed props via
  a local `type FooProps = {...}` above the component, not inline destructured types.
- Client components get an explicit `"use client"` (e.g. `Header.tsx`, `ContactForm.tsx`);
  everything else is a server component by default.
- Styling is Tailwind utility classes plus inline `style={}` for values driven by CSS
  custom properties (e.g. `style={{ maxWidth: "var(--shell-w)" }}`) — this repo mixes both
  deliberately, it's not an inconsistency to "fix".
- Comments are sparse and explain layout/design *why* (e.g. why a rule is inset by a
  specific padding), not *what* the JSX does.
- Path alias `@/*` → `./src/*` (see `tsconfig.json`).

## 5. Design gotchas

- **The site is light-only.** There is no dark theme, no `light-dark()` tokens, no
  `prefers-color-scheme` block and no theme toggle. `color-scheme` is pinned to `light`.
  Don't reintroduce a dark palette without a design decision behind it.
- **The legal entity name lives in `src/lib/entity.ts`, nowhere else.** Intuitum, Inc. is
  not incorporated yet, and the terms, privacy policy and DPA name the operator as a
  contracting party, a GDPR processor and a copyright holder — claims an entity that
  doesn't exist can't make. `LEGAL_ENTITY` is `"Intuitum"` until it's filed; changing that
  one string switches every page back to `"Intuitum, Inc."`. Never hardcode it again.
- **This is the lab's site, not a product site.** Intuitum builds Diffuse (code review)
  and Solo (a development environment); both carry their own separate identities, the way
  Cognition's site is not Devin's. Do **not** import a product's palette, mark or type
  here — Diffuse's accent is dark-only and documented as failing on light surfaces. Name
  products in prose, in our palette; link out rather than restyle. See design.md §10.
- **Use the supplied brand artwork without recomposing it.** The standalone mark is a
  700px square. `Lockup.tsx` preserves the original `0 0 4507 709` coordinate system and
  its 189-unit mark-to-word gap. `ParticleLogo.tsx` samples the square. The favicon is the
  deliberate exception: `src/app/icon.svg` combines a black circle and white square for
  legibility at tab size.
- **Never derive canvas geometry from `getBoundingClientRect().top` outside first paint.**
  It is viewport-relative, so it changes with scroll — and mobile browsers fire `resize`
  *during* scroll as the URL bar collapses. `ParticleLogo` did this and the whole field
  jumped on every scroll on mobile while looking perfectly still on desktop, which has no
  URL bar. `resize()` now early-returns unless the wrapper's own box or the DPR changed.
- **Favicon rasters are generated.** `src/app/favicon.ico` and `src/app/apple-icon.png`
  are built from `src/app/icon.svg` and `scripts/apple-icon.svg` by
  `scripts/gen-favicons.sh` (needs ImageMagick). Don't hand-edit them.

## 6. Deploy gotchas

- **Branch/deploy flow — read [WORKFLOW.md](./WORKFLOW.md) before pushing anything.**
  Quick version: branch off `origin/preview` (not `main`) as `<tool>/<slug>`, PR into
  `preview`, merge once the checks are green (no approval required, agents self-merge).
  Both `main` and `preview` are branch-protected — PR required, no direct push, no
  force-push/delete, `enforce_admins` on (blocks org admins too).
- `main` = Production (`intuitum.xyz`, public) · `preview` = Preview
  (`intuitumxyz-git-preview-intuitum.vercel.app`, org members only). Ship by PRing
  `preview` → `main`.
- **Keep `main` and `preview` from drifting.** They diverged once on the CI workflow files
  and sat unmergeable; a release PR that conflicts is the symptom. Promote regularly.
- **Never let the Vercel CLI auto-create a project.** `vercel pull --yes` matches by
  directory name; if it finds no match it silently creates a brand-new Vercel project
  named after the folder, deployed outside the real project. Don't run `vercel deploy` /
  `vercel pull --yes` to "make a preview" — a PR into `preview` already gets you one via
  the git integration. Full details and the safe fallback in WORKFLOW.md.
- Don't change the Vercel Framework Preset (must stay Next.js) and don't attach a custom
  domain to `preview` (that would make it publicly reachable, defeating org-only access).

## More detail

- [WORKFLOW.md](./WORKFLOW.md) — full branch/PR/deploy process, Vercel environment table, CLI gotchas
- [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) — local setup, all scripts
- [design.md](./design.md) — design system/tokens (kept in sync with `globals.css`)

## Cursor Cloud specific instructions

Single service: the Next.js dev server. `npm install` is the only setup step; the
commands to lint / typecheck / build / run are in §1 and `docs/DEVELOPMENT.md` — use those.

- **No env vars are needed to run.** `npm run dev` (and `lint`/`tsc`/`build`) all work
 with zero secrets — a fresh clone has no `.env*`. The site is almost entirely static;
 nothing has a database.
- **The one interactive feature is the contact form** (`/contact` → `POST /api/contact`).
 With no `RESEND_API_KEY`/`CONTACT_FROM` it returns a **designed 503** ("Email delivery
 isn't configured yet.") — that is correct, not a bug. To exercise the *full* flow
 locally without emailing a real inbox, run the dev server with a Resend sending key on
 the verified `intuitum.xyz` domain plus `CONTACT_FROM="Intuitum <noreply@intuitum.xyz>"`
 and `CONTACT_TO=delivered@resend.dev` (Resend's test-recipient address). The form then
 reaches its green "Thanks — your note is on its way." success state.
- The `check-env.mjs` WARN lines printed during `npm run build` about unset
 `RESEND_*`/`MARKETING_*` vars are expected locally — the build never fails on them.
