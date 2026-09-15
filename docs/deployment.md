# Deployment

Intuitum and e share the existing `intuitum` Vercel project and its Git integration.
A merge to `main` deploys production. Review changes locally and through the pull
request's Vercel preview before merging.

## Pull requests

- Branch from `origin/main`; keep one concern per PR.
- Open a PR only when requested. Passing checks does not authorize a merge.
- Use a conventional title such as `fix: restore docs home navigation`.
- Describe the final behavior, implementation, and validation. Include desktop
  and mobile screenshots for visual changes.
- Preserve human attribution. Do not add model or agent attribution trailers.
- Do not push directly to `main`, force-push, or bypass required checks.

The required check names are `Vercel`, `Lint & typecheck`, and `Secret scan`.
Keep those exact names in workflows because branch rules depend on them.
GitHub-hosted runners run repository checks and Gitleaks scans the full history.

## Release checks

Run formatting checks, lint, TypeScript, tests, and a production build. Use the
[browser checklist](development.md#browser-review) for affected pages. For host
routing changes, verify both `/e` on a preview host and e's subdomain behavior.

Attach `e.intuitum.sh` to the existing Vercel project. Keep the Framework Preset
as Next.js. Do not create a project or release with `vercel deploy` or
`vercel pull --yes`; use the configured Git integration.

Deployment environment variables are configured in Vercel. New values reach the
application on a new deployment. Keep secrets out of source, logs, and screenshots.
The build's configuration report prints names and missing settings, never values.

## Contact protection

The public contact endpoint depends on the configured Vercel Firewall rule as
well as application checks. Preserve the rule on `/api/contact`: 20 POST requests
per IP per 10 minutes. Shared product hosts use the same endpoint and rule.
See [Contact and email](contact.md) for signing keys and rate-limit behavior.
