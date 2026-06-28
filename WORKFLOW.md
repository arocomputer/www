# Branch & Deploy Workflow

This repo runs **many agents in parallel** against a shared Vercel project. To keep
Production safe, work flows through a protected **Preview** branch before it is
promoted to **Production**. Read this before pushing anything.

## Environments

| Branch    | Vercel environment | URL                                              | Public?              |
| --------- | ------------------ | ------------------------------------------------ | -------------------- |
| `main`    | **Production**     | `intuitum.xyz`                                   | Yes                  |
| `preview` | **Preview**        | `intuitumxyz-git-preview-intuitum.vercel.app`    | **Org members only** |

- `main` deploys to the live site. Never push to it directly.
- `preview` is the long-lived integration branch. It is the default target for all
  feature work and gets a stable Preview deployment that only logged-in members of
  the Intuitum Vercel org can reach.

## The loop (do this)

1. **Branch off `preview`**, not `main`:
   ```bash
   git fetch origin
   git switch -c <tool>/<short-slug> origin/preview   # e.g. claude/hero-copy, cursor/nav-fix
   ```
2. Make your change. Keep PRs small and focused.
3. **Open a PR into `preview`** (never into `main`):
   ```bash
   gh pr create --base preview --fill
   ```
4. Wait for the **`Vercel`** status check to go green (it builds your branch's
   Preview deployment). Review the Preview URL in the PR.
5. **Merge once `Vercel` is green.** No human approval is required — agents
   self-merge. A red `Vercel` check blocks the merge.

## Promoting Preview → Production

When `preview` is ready to ship, open a PR from `preview` into `main`:

```bash
gh pr create --base main --head preview --title "Release: preview → main"
```

Merging it deploys to Production (`intuitum.xyz`). Same rule: the `Vercel` check
must be green.

## Branch protection (why direct pushes fail)

Both `main` and `preview` are protected with identical rules:

- Pull request required — **no direct pushes** (enforced for admins too).
- **0 required approvals** — agents self-merge.
- Required status check: **`Vercel`** must pass.
- No force-pushes, no branch deletion.

If you get a push rejection, that's working as intended — open a PR. Emergencies
(direct hotfix to `main`) require an org admin to temporarily lift
`enforce_admins` on the branch in GitHub settings.

## Vercel notes for agents

- **Don't change the Framework Preset.** It must stay **Next.js**. Setting it to
  `null`/Other breaks every build with `STATIC_BUILD_NO_OUT_DIR`, which keeps the
  `Vercel` gate permanently red and blocks all merges.
- **Don't attach a custom domain to a preview branch** (e.g. `preview.intuitum.xyz`).
  Vercel "Standard Protection" exempts custom domains, so it would be **publicly
  reachable**. Use the org-only `intuitumxyz-git-preview-...vercel.app` URL instead.
- Preview deployments are private to the Vercel org by design (Standard Protection).
  Share the PR, not a raw link, with people outside the org.
