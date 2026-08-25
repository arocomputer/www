# Branch and deploy workflow

`main` is the only long-lived branch. Every merged pull request deploys to
[intuitum.xyz](https://intuitum.xyz). There is no shared integration or preview
branch.

## Make a change

1. Start from the latest `main`:

   ```bash
   git fetch origin
   git switch -c <tool>/<short-slug> origin/main
   ```

2. Make one focused change. For interface work, review it locally at the relevant
   desktop and mobile sizes.

3. Run the checks that apply:

   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```

4. Open a pull request into `main`:

   ```bash
   gh pr create --base main --fill
   ```

5. Merge when all required checks pass. No approval is required, so agents may
   merge their own pull requests.

Merging to `main` deploys straight to production. Keep pull requests small enough
that a production change is easy to review and easy to revert.

## Required checks

GitHub protects `main` from direct pushes, deletion, and force-pushes. These checks
must pass:

- `Vercel`
- `Lint & typecheck`
- `Secret scan`

The check names are part of the branch rules. Do not rename the jobs in
`.github/workflows/` without updating the GitHub ruleset at the same time.

## Review the site locally

Use the local server while designing and building:

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Lint and TypeScript cannot catch visual regressions,
so inspect interface changes in a browser before opening the pull request. The
Vercel check also creates a deployment for the pull request, but it is not an
integration branch or a second release stage.

## Vercel safety

Use the Git integration. Do not run `vercel deploy` or `vercel pull --yes` to make
a deployment. Vercel can match the worktree directory name instead of the existing
project and silently create a stray project.

If a task explicitly requires the CLI, link the real project first and inspect
`.vercel/project.json` before doing anything else:

```bash
vercel link --yes --project intuitum.xyz --scope intuitum --token "$VERCEL_API_TOKEN"
```

The real project ID is `prj_1BmoCSzk14G9tbozBaOOOFmv41x5`. Stop if the file shows
a different ID. Never change the Vercel Framework Preset from Next.js.
