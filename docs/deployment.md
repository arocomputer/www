# Deployment

The `aro` Cloudflare Worker serves `aro.computer` and redirects
`e.aro.computer` to `ulo.sh`. A merge to `main` runs
`.github/workflows/deploy.yml`, which builds the site and runs `wrangler deploy`.
Deploys queue rather than overlap. Review changes locally with `npm run preview`
before merging. The ulo website is live and points to source builds while
public packages are paused. Its source lives in `arocomputer/ulo` under `services/www/`.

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
covers Aro pages and the old-product redirects. CI runs this suite after
the production build.

The deploy workflow uses the `Production` environment. It needs a
`CLOUDFLARE_API_TOKEN` secret allowed to edit Workers and a
`CLOUDFLARE_ACCOUNT_ID` variable. `npm run deploy` builds and deploys from a
machine with the same access; use it only with authorization.

Runtime configuration lives on the Worker, not in the build. Set each secret
from [Contact and email](contact.md) with `npx wrangler secret put NAME`; a new
secret applies without a rebuild. Keep secrets out of source, logs, and
screenshots.

## Contact protection

The public contact endpoint relies on application checks, a ten-minute
per-IP limit counted in a Durable Object. The ulo Worker calls this service
for contact delivery and signing tokens. Its zone has a separate burst rule
blocking an IP for 10 seconds after five POSTs within 10 seconds.
See
[Contact and email](contact.md) for signing keys and rate-limit behavior.
