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
- CI (`.github/workflows/checks.yml`) runs on every PR: `npm ci`, `npm run lint`,
  `npx tsc --noEmit` on ubuntu-latest. Env-free static gate; Vercel owns the real build.

## 2. Layout

| Path | What's there |
| --- | --- |
| `src/app/layout.tsx` | Root layout for every route — fonts (`next/font/google`: Geist, Geist Mono, Spectral, EB Garamond), metadata/viewport, persistent `<Sidebar />` |
| `src/app/page.tsx` | `/` — hero only (headline + `<ParticleLogo />`). Rest of the homepage is parked in drafts, nothing links to it yet |
| `src/app/contact/` | `/contact` — `ContactForm.tsx` builds a `mailto:` link. No backend, no API routes, no database |
| `src/components/` | Shared components: `Sidebar.tsx` (nav), `Logo.tsx`, `ParticleLogo.tsx`, `Section.tsx` |
| `src/drafts/` | Real, working code for a future fuller site (`home-full.tsx`, `research-page.tsx`, `blog-page.tsx`) — deliberately excluded from the build graph (nothing under `src/app` imports it) and from lint/typecheck. **Not dead code** — staged for later rollout, don't delete casually |
| `src/app/globals.css` | Tailwind v4 CSS-first config — **no `tailwind.config.js/ts`**. All design tokens (`--color-*`, `--font-*`, `--radius`, `--ease*`, layout vars like `--shell-w`/`--sidebar-w`) live in the `@theme {}` block here |
| `design.md` | Aspirational design spec — directional, not a 1:1 match to what's implemented. Verify against actual code (e.g. current fonts are Geist/Spectral/EB Garamond) before citing it as fact |

Only two routes are live today: `/` and `/contact`. Verify current state before assuming otherwise — drafts get promoted over time.

## 3. Conventions

Read a couple of real components before writing new ones — don't invent conventions:

- Components are plain exported functions (`export function Foo(...)`), typed props via
  a local `type FooProps = {...}` above the component, not inline destructured types.
- Client components get an explicit `"use client"` (e.g. `Sidebar.tsx`, `ContactForm.tsx`);
  everything else is a server component by default.
- Styling is Tailwind utility classes plus inline `style={}` for values driven by CSS
  custom properties (e.g. `style={{ maxWidth: "var(--shell-w)" }}`) — this repo mixes both
  deliberately, it's not an inconsistency to "fix".
- Comments are sparse and explain layout/design *why* (e.g. why a rule is inset by a
  specific padding), not *what* the JSX does.
- Path alias `@/*` → `./src/*` (see `tsconfig.json`).

## 4. Gotchas

- **Branch/deploy flow — read [WORKFLOW.md](./WORKFLOW.md) before pushing anything.**
  Quick version: branch off `origin/preview` (not `main`) as `<tool>/<slug>`, PR into
  `preview`, merge once the `Vercel` check is green (no approval required, agents
  self-merge). Both `main` and `preview` are branch-protected — PR required, no direct
  push, no force-push/delete, `enforce_admins` on (blocks org admins too).
- `main` = Production (`intuitum.xyz`, public) · `preview` = Preview
  (`intuitumxyz-git-preview-intuitum.vercel.app`, org members only). Ship by PRing
  `preview` → `main`.
- **Never let the Vercel CLI auto-create a project.** `vercel pull --yes` matches by
  directory name; if it finds no match it silently creates a brand-new Vercel project
  named after the folder, deployed outside the real project. Don't run `vercel deploy` /
  `vercel pull --yes` to "make a preview" — a PR into `preview` already gets you one via
  the git integration. Full details and the safe fallback in WORKFLOW.md.
- Don't change the Vercel Framework Preset (must stay Next.js) and don't attach a custom
  domain to `preview` (that would make it publicly reachable, defeating org-only access).
- **Agent PR provenance**: `.github/workflows/codex-review-followup.yml` identifies which
  agent authored a PR by scanning commits for a `Co-authored-by: <name> <cli>@agents.eve`
  trailer. The branch-naming convention (WORKFLOW.md) uses lane names `claude`, `codex`,
  `cursor` — but as of this writing that workflow's case statement still matches
  `cursor-agent`, not `cursor`, for the Cursor lane (a live discrepancy — check the file
  before relying on it if you're touching that automation).
- The "Solo" nav button (`Sidebar.tsx`) links to `/#solo`, an anchor that only exists in
  `src/drafts/home-full.tsx` — not the file that renders at `/`. It's currently a dead
  link on the live site. Verify still true before treating it as a bug to fix silently.
- Codex "no findings" reviews can still post a non-empty boilerplate body — don't assume
  an empty-body check is a reliable signal for "nothing to address" if you're touching
  review-automation tooling.

## More detail

- [WORKFLOW.md](./WORKFLOW.md) — full branch/PR/deploy process, Vercel environment table, CLI gotchas
- [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) — local setup, all scripts
- [design.md](./design.md) — design system/tokens (directional, verify against code)
