# Agent guide

This is the Intuitum marketing site (Next.js 16, App Router, Tailwind v4).

**Before you push, read [WORKFLOW.md](./WORKFLOW.md).** Summary:

- Branch off **`preview`**, not `main`.
- Open PRs into **`preview`** (`gh pr create --base preview --fill`).
- Merge once the **`Vercel`** check is green — no approval needed, agents self-merge.
- `main` = Production (`intuitum.xyz`); `preview` = Preview. Both are protected; direct pushes are rejected.
- Don't change the Vercel Framework Preset (must stay Next.js) and don't add custom domains to preview branches.

## Local dev

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # mirrors the Vercel production build
```

## CI

Pull requests run lint and strict TypeScript checks on the restricted `intuitum-ci`
Linux runner pool. Secret scanning uses the same isolated pool. Codex review
follow-up and CI failure alerts use the separate `intuitum-automation` pool.
Organization admins can use the audited PR-only ruleset bypass during a box outage.
