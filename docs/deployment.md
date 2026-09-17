# Deployment

Intuitum and e are one Cloudflare Worker, `intuitum` in `wrangler.jsonc`, with
custom domains for `intuitum.sh`, `www.intuitum.sh`, and `e.intuitum.sh`. A merge
to `main` runs `.github/workflows/deploy.yml`, which builds the site and runs
`wrangler deploy`. Deploys queue rather than overlap. Review changes locally with
`npm run preview` before merging.

Each pull request from this repository also gets a preview:
`.github/workflows/preview.yml` deploys the PR to its own Worker,
`intuitum-pr-<number>.intuitum.workers.dev`, and keeps one comment on the PR
with its links. Previews have no secrets, so their contact forms don't send, and
e's pages are under `/e` there. Closing the PR deletes the Worker.
`scripts/pr-preview.mjs` explains why a preview is a separate Worker.

## Pull requests

- Branch from `origin/main`; keep one concern per PR.
- Open a PR only when requested. Passing checks does not authorize a merge.
- Use a conventional title such as `fix: restore docs home navigation`.
- Describe the final behavior, implementation, and validation. Include desktop
  and mobile screenshots for visual changes.
- Preserve human attribution. Do not add model or agent attribution trailers.
- Do not push directly to `main`, force-push, or bypass required checks.

The required check names are `Lint & typecheck` and `Secret scan`. Keep those
exact names in workflows because branch rules depend on them. GitHub-hosted
runners run repository checks and Gitleaks scans the full history.

## Release checks

Run formatting checks, lint, TypeScript, tests, and a production build. Use the
[browser checklist](development.md#browser-review) for affected pages. For host
routing changes, run `npm run test:routes` against `npm run preview`, which
covers `/e` on the apex host and e's subdomain behavior.

The deploy workflow needs two repository secrets: `CLOUDFLARE_API_TOKEN` (a
token allowed to edit Workers) and `CLOUDFLARE_ACCOUNT_ID`. `npm run deploy`
builds and deploys from a machine with the same access; use it only with
authorization.

Runtime configuration lives on the Worker, not in the build. Set each secret
from [Contact and email](contact.md) with `npx wrangler secret put NAME`; a new
secret applies without a rebuild. Keep secrets out of source, logs, and
screenshots.

## Contact protection

The public contact endpoint relies on application checks, a ten-minute
per-IP limit counted in a Durable Object, and a Cloudflare rate limiting rule on
the intuitum.sh zone that blocks an IP for 10 seconds after 5 POSTs to
`/api/contact` within 10 seconds (the longest window the Free plan allows).
Shared product hosts use the same endpoint and rules. See
[Contact and email](contact.md) for signing keys and rate-limit behavior.
