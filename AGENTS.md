# Agent guide

Marketing sites for Intuitum, the applied research lab behind Diffuse and 𝑒.
The lab lives in `src/app/(lab)`. The independent e site lives in
`src/app/(sub)/e`, served at `e.intuitum.sh` through `src/proxy.ts` and available
at `/e` on local and preview deployments. The design rules below apply to the
lab; e's separate identity is documented in [docs/e-site.md](docs/e-site.md).
Production is [intuitum.sh](https://intuitum.sh). The stack is Next.js 16 with
the App Router, React 19, strict TypeScript 5, and Tailwind CSS v4.

The package is named `intuitum-sh`. See [architecture](docs/architecture.md) for
site boundaries, subdomains, and file naming.

## 1. Design comes first

Design quality is the first constraint in this repository. A change that works but
weakens the visual system is not done.

- Read [DESIGN.md](./DESIGN.md) before changing layout, type, color, motion, copy,
  or brand assets.
- Read the existing component and its surrounding page before writing a new pattern.
- Review interface changes in a browser at desktop and mobile widths. Lint and
  TypeScript do not catch visual regressions.
- Preserve the restrained editorial direction. Do not default to generic SaaS cards,
  oversized calls to action, gradients, decorative shadows, or extra copy.
- The site is light-only, with black `#000000` text on Pierre's gray `#F7F7F8` paper.
  Use semantic tokens. Do not restore a theme toggle, dark variants, or stored
  theme preferences. Pages use a compact Calibri/Carlito column pinned left on
  desktop. Text selection is orange `#E29749`. Homepage row hover turns only
  product descriptions or writing dates orange, leaving names and titles
  unchanged. Other links dim on hover without a fill.
- Intuitum is the lab, not a product skin. Mention Diffuse and 𝑒 in
  Intuitum's type and palette.
- Design tokens live in `src/app/(lab)/globals.css`. Tailwind v4 is configured in CSS, so
  there is no `tailwind.config.js` or `tailwind.config.ts`.
- Keep `DESIGN.md` aligned with the implementation. If they disagree, the code is
  current and the documentation must be fixed in the same change.

## 2. Commands

```bash
npm install
npm run dev          # http://localhost:3000
```

| Check | Command | Notes |
| --- | --- | --- |
| Lint | `npm run lint` | ESLint flat config in `eslint.config.mjs` |
| TypeScript | `npx tsc --noEmit` | There is no `typecheck` script |
| Build | `npm run build` | Matches the Vercel production build |
| Contact tests | `npm run test:contact` | Node 22 built-in tests for note validation and subjects |

Do not add a test framework for an unrelated change. The required gates are lint,
strict TypeScript, secret scanning, and the Vercel build.

Behavior changes need focused tests. A regression test must fail against the
unfixed code for the intended reason. Reuse the existing test setup; do not add
tests that merely assert the framework works or preserve deleted behavior.
Fix regressions in the implementation rather than weakening the tests.

`src/drafts/**` is excluded from lint and TypeScript. Hand-check any change there.
If `.next/types` refers to a deleted route, remove `.next` and run TypeScript again.

## 3. CI

Pull requests into `main` require these exact check names:

- `Vercel`
- `Lint & typecheck`
- `Secret scan`

The names are part of the GitHub ruleset. Renaming a job can leave every pull request
blocked even when the visible checks pass.

`.github/workflows/checks.yml` runs `npm ci`, lint, TypeScript, and contact tests on Node 22.
`.github/workflows/secret-scan.yml` runs Gitleaks over the full history. Both use
GitHub-hosted runners. The old `linux-ci` and `intuitum-automation` self-hosted runner
labels were decommissioned on 2026-07-28. Do not restore them without confirming a
runner is online.

## 4. Repository map

| Path | Purpose |
| --- | --- |
| `src/app/(lab)/layout.tsx` | Fonts, metadata, viewport, persistent `Header` and `Footer` |
| `src/app/(lab)/page.tsx` | Lab introduction, product directory, research, writing, and contact |
| `src/app/(lab)/writings/[slug]/` | Individual writings, backed by `src/lib/posts.ts`; the homepage is their only index |
| `src/app/(lab)/contact/` | Contact page and client form |
| `src/app/api/contact/` | Public email endpoint |
| `src/app/api/form-token/` | Signed timing-token endpoint |
| `src/app/api/unsubscribe/` | Signed unsubscribe endpoint |
| `src/app/(lab)/legal/` | Grouped legal directory, reached through the footer's single Legal link |
| Legal routes | Terms, privacy, DPA, subprocessors, acceptable use, security, and vulnerability reporting |
| `src/components/` | Shared page, navigation, legal, logo, and section components |
| `src/drafts/` | Working future pages kept outside the build graph; do not delete them as dead code |
| `src/lib/` | Email, contacts, campaign, rate-limit, entity, posts, and token logic |
| `src/app/(lab)/globals.css` | Tailwind import, design tokens, global type roles, and motion policy |
| `DESIGN.md` | Visual and brand rules |

Environment variables are documented in `.env.example`. The project has no database.

### Public route indexes

These files describe the site to crawlers and assistants. Route changes must update
them by hand.

| File | Keep aligned with |
| --- | --- |
| `src/app/(lab)/sitemap.ts` | Every indexable route and post |
| `public/llms.txt` | Curated map of the same public routes |
| `public/robots.txt` | Crawl rules and sitemap location |
| `src/app/(lab)/robots/page.tsx` | Reads `public/robots.txt` verbatim at build time |
| `public/.well-known/security.txt` | Vulnerability route and expiry date |

Named user-agent groups in `robots.txt` replace the `*` group rather than inheriting
it. Keep `Disallow: /api/` in both places. Do not block `/unsubscribe`; the route sends
`noindex`, and a blocked crawler cannot read that instruction.

## 5. Public endpoint safety

`/api/contact` is an unauthenticated email sender. Its main risk is relay abuse that
burns the sending domain or Resend account.

Both contact paths send `name`, `email`, `subject`, `comments`, `subscribe`,
`company_website`, and `form_token`. `src/lib/contact-note.ts` shares field caps
and validation between the browser and endpoint. Name, email, and message are
required; subject is optional. The guided chat's addition question is not a
security boundary.

The endpoint has four separate protections:

1. A Vercel Firewall rate limit blocks floods before a function invocation.
2. `src/lib/rate-limit.ts` returns a friendlier 429 for ordinary repeated submits.
3. The `company_website` honeypot catches bots that fill every field.
4. `src/lib/form-token.ts` signs a timing token that direct POST scripts cannot mint.

Do not remove one because another exists. Never replace the shared limiter with a
module-level `Map`; serverless instances do not share that state. The limiter fails
open if its backend is unavailable and logs the failure. Upstash REST is optional. The
in-process fallback is acceptable only while the Vercel Firewall remains the outer limit.

The firewall rule is 20 POST requests per IP per 10 minutes on `/api/contact`:

```bash
vercel firewall rules add "Rate limit contact API" \
  --condition '{"type":"path","op":"eq","value":"/api/contact"}' \
  --condition '{"type":"method","op":"eq","value":"POST"}' \
  --action rate_limit \
  --rate-limit-window 600 --rate-limit-requests 20 \
  --rate-limit-keys ip --rate-limit-action deny --yes
```

Runtime configuration is baked into the deployment at build time. After changing an
environment variable, trigger a new build and read the config report in the Vercel log.
Most protections fail open when configuration is absent so the contact form remains
available. Missing `RESEND_API_KEY` or `CONTACT_FROM` is the deliberate exception and
returns a clear 503 instead of pretending the message was sent.

Use separate Resend keys when possible. `RESEND_API_KEY` needs sending access and should
be domain-restricted. `RESEND_CONTACTS_API_KEY` needs contacts write access. Never put a
secret in a `NEXT_PUBLIC_` variable.

### Consent and marketing mail

- The contact form subscribes a person only when they tick the unchecked consent box.
  Submitting a message alone is not marketing consent. Both paths use the same
  review checkbox. Reset clears it. Marketing contacts receive only the email
  address; do not guess given and family names from the single name field.
- The contacts write happens after the notification sends. A contacts API failure must
  not discard a person's message.
- Campaigns go through `src/lib/campaign.ts`. It skips every contact not explicitly
  marked `unsubscribed === false` and paces sends under Resend limits.
- Run every campaign with `dryRun` first.
- Marketing messages go through `src/lib/marketing.ts`. It requires
  `{{unsubscribe_url}}` and `{{postal_address}}`, adds RFC 8058 one-click headers, and
  sends per recipient so the HMAC unsubscribe URL stays personal.

The legal entity name lives in `src/lib/entity.ts`. Do not hardcode `Intuitum, Inc.` in
legal copy. `LEGAL_ENTITY` remains `Intuitum` until incorporation.

## 6. Code conventions

- Preserve unrelated changes. Do not revert or reformat code outside the task.
- Keep the implementation small. Add abstractions, dependencies, or configuration
  only when the current change needs them.
- Check every consumer of shared code. Changes to routing, metadata, contact
  validation, or email delivery need a decision for both the lab and e sites,
  even when one needs no change. Keep their navigation and visual identities separate.
- Components are named exported functions.
- Define a local props type above the component instead of typing destructured props
  inline.
- Add `"use client"` only when the component needs client behavior.
- Use Tailwind utilities. Inline styles are appropriate for values driven by CSS custom
  properties.
- Comments explain a function, contract, or non-obvious design reason. Do not narrate JSX.
- Rewrite touched comments and docs when behavior changes. Do not append a second
  explanation beside stale guidance or use documentation as a running PR summary.
- Record changes to host routing or trust boundaries in the existing architecture
  or development docs. Ordinary implementation details belong beside the code.
- The `@/*` alias maps to `./src/*`.

### Brand details

Use `public/logo.svg`, `public/lockup.svg`, and `public/wordmark.svg` as the
canonical artwork. The 700px squircle uses Apple's native SwiftUI continuous
corner path at radius 157.5, not circular `border-radius` corners. The lowercase
wordmark reuses the original heavier letters with true circular dots on both i's.
The lockup is `0 0 4523 709`, with a 189-unit visual gap. All artwork is black.
`logo.tsx` and `lockup.tsx` load the canonical files; there is no version selector.

`page-frame.tsx` owns all page entrances. A fresh homepage load uses the centered
logo sequence from `home-entrance.tsx`; later navigation, including back to home,
uses the blur/fade/rise entrance. Keep reduced-motion and interaction cancellation
behavior. Automatic route focus on the main landmark must not cancel entry.

Regenerate browser and iOS icons with `scripts/gen-favicons.sh`, which requires
Node.js and ImageMagick. It reverses the canonical squircle inside the original
black circular badge. The social image embeds the canonical lockup.

## 7. Branches and deployment

`main` is the only long-lived branch. Branch from `origin/main`, open the pull request
into `main`, and merge only after all
required checks pass. Direct pushes, force-pushes, and deletion are blocked.

### Pull requests

- Open a PR only when explicitly asked. Passing checks does not authorize a merge.
- Use conventional commit titles in plain language, such as
  `fix: restore scroll position when opening a doc`. Use `fix`, `feat`, `perf`,
  `refactor`, `docs`, `test`, or `chore`. The title becomes the squash commit.
- Describe the problem, the fix, and the checks performed. Do not add AI attribution:
  no model or harness line, agent self-mention, or `Co-authored-by` or `Assisted-by`
  trailer for an AI. Preserve attribution to human contributors.
- Keep one concern per PR. Unrelated cleanup belongs in a separate change.
- Include desktop and mobile screenshots for visual changes. Describe any behavior
  checks, including keyboard interaction and reduced motion when affected.

A merge to `main` deploys production. There is no shared preview branch or promotion
step. Use `npm run dev` for visual work and the pull request deployment for final review.

Do not run `vercel deploy` or `vercel pull --yes` to create a deployment. Vercel may
silently create a project named after the worktree. Use the Git integration. Never change
the Framework Preset from Next.js.

## 8. Cursor Cloud

The only service is the Next.js development server. No environment variables are needed
for development, lint, TypeScript, or builds.

Without Resend configuration, the contact form returns the expected 503 message. For a
successful local send, use a Resend key on the verified `intuitum.sh` domain with
`CONTACT_FROM="Intuitum <noreply@intuitum.sh>"` and
`CONTACT_TO=delivered@resend.dev`. Build warnings about missing `RESEND_*` and
`MARKETING_*` variables are expected locally.

## References

- [DESIGN.md](./DESIGN.md)
- [docs/development.md](./docs/development.md)
