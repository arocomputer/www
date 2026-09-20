# Deployment

Aro, e, and Aero are one Cloudflare Worker, `aro` in `wrangler.jsonc`, with
canonical domains for `aro.computer`, `e.aro.computer`, and
`aero.aro.computer`. The Worker keeps the
old Intuitum domains attached only to redirect each URL to its Aro equivalent.
Cloudflare renamed the Worker in place, preserving its secrets and Durable
Object data. A merge to `main` runs `.github/workflows/deploy.yml`, which builds
the site and runs `wrangler deploy`. Deploys queue rather than overlap. Review
changes locally with `npm run preview` before merging.

## Pull requests

- Branch from `origin/main`; keep one concern per PR.
- Open a PR only when requested. Passing checks does not authorize a merge.
- Use a conventional title such as `fix: restore docs home navigation`.
- Describe the final behavior, implementation, and validation. Include desktop
  and mobile screenshots for visual changes.
- Preserve human attribution. Do not add model or agent attribution trailers.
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
covers Aro, Aero, and e on the apex and product hosts. CI runs this suite after
the production build.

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
the aro.computer zone that blocks an IP for 10 seconds after 5 POSTs to
`/api/contact` within 10 seconds (the longest window the Free plan allows).
Shared product hosts use the same endpoint and rules. See
[Contact and email](contact.md) for signing keys and rate-limit behavior.
