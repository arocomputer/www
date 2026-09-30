# Deployment

Aro and e are one Cloudflare Worker, `aro` in `wrangler.jsonc`. The canonical
hosts are `aro.computer` and `e.aro.computer`; e's old `aro.computer/e` paths
redirect to its host.
A merge to `main` runs
`.github/workflows/deploy.yml`, which builds the site and runs `wrangler deploy`.
Deploys queue rather than overlap. Review changes locally with `npm run preview`
before merging.
The same trusted-main workflow checks for merged e guide changes twice an hour.
It skips unchanged guide trees, pins the exact e commit for the build and source
links, and records successful publication in the `docs-source` deployment history.
Failed uploads leave the previous source current so the next run retries. Delayed
runs from older website commits cannot replace current site code. No cross-repository
write token or PR-triggered privileged workflow is used. Scheduled workflows activate
only after merge; Cloudflare credentials remain in the Production environment.

## Pull requests

- Branch from `origin/main`; keep one concern per PR.
- Open a PR only when requested. Passing checks does not authorize a merge.
- Use a conventional title such as `fix: restore docs home navigation`.
- Describe the final behavior, implementation, and validation. Include desktop
  and mobile screenshots for visual changes.
- Preserve accurate human, agent, and service attribution. A human owns verification and review; do not rewrite provenance.
- Do not push directly to `main`, force-push, or bypass required checks.

The required check names are `Build and test` and `Scan for secrets`. Keep those
exact names in workflows because branch rules depend on them. GitHub-hosted
runners run the same release checks documented below, including the built
Worker routing suite. Gitleaks scans the full history in a separate security
workflow.

## Release checks

Run formatting checks, lint, TypeScript, tests, and a production build. Use the
[browser checklist](development.md#browser-review) for affected pages. For host
routing changes, run `npm run test:routes` against `npm run preview`, which
covers Aro and e on the apex and e hosts. CI runs this suite after
the production build.

The deploy workflow uses the `Production` environment. It needs a
`CLOUDFLARE_API_TOKEN` secret allowed to edit Workers and a
`CLOUDFLARE_ACCOUNT_ID` variable. `npm run deploy` builds and deploys from a
machine with the same access; use it only with authorization.

Runtime configuration lives on the Worker, not in the build. Set each secret
from [Contact and email](contact.md) with `npx wrangler secret put NAME`; a new
secret applies without a rebuild. Keep secrets out of source, logs, and
screenshots.

## Tooling checks and dependency security

`npm run workflows` checks action syntax and security with checksum-pinned tools.
`npm run test:infra` covers deployment decisions and verified tool installation,
including Windows ZIP archives. `npm run test:worker` starts the built Worker and
checks both public hosts; both CI and deployment run that same command.

Wrangler and the Cloudflare Vite plugin are updated to their patched versions.
The `fflate` override pins the compatible 0.7.5 security patch for Satori's ZIP64
parser (GHSA-px8p-9vwx-vf98), avoiding a Satori downgrade. Remove the override
when upstream resolves a patched version itself, after auditing and testing.
