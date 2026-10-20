# Deployment

Aro is one Cloudflare Worker, `aro` in `wrangler.jsonc`. Its canonical host is
`aro.computer`; `diffuse.aro.computer`, `e.aro.computer`, and `wove.aro.computer`
are redirects to `/diffuse`, `/e`, and `/wove`. Wrangler declares the product
hosts as custom domains. New host bindings take effect on deployment and require
the `aro.computer` zone to be managed by the deploying Cloudflare account.

A merge to `main` runs `.github/workflows/deploy.yml`, which validates, builds,
and deploys the site. Deploys queue rather than overlap. The upload step checks
that its commit is still current on main before deploying, so an outdated build
cannot intentionally replace a newer revision. This check is not atomic across
GitHub and Cloudflare. Builds need no external product documentation checkout.
Review locally with `npm run preview` before merging.

## Pull requests

- Branch from `origin/main`; keep one concern per PR.
- Open a PR only when requested. Passing checks does not authorize a merge.
- Use a conventional title such as `fix: restore docs home navigation`.
- Describe the final behavior, implementation, and validation. Include desktop
  and mobile screenshots for visual changes.
- Preserve accurate human, agent, and service attribution. A human owns verification and review; do not rewrite provenance.
- Do not push directly to `main`, force-push, or bypass required checks.

The required check names remain `Build and test` and `Scan for secrets`, but
names alone do not prove which workflow ran. On 2026-10-18, the active rulesets
required those names but did not authenticate workflow sources, require code-owner
review, or require an approval. An administrator must activate the organization
protection policy for `arocomputer/site` after reviewing and publishing these
workflow changes to trusted main. Workflow requirements need GitHub Enterprise
Cloud.
Require both workflows from this repository's protected `refs/heads/main`, require
current code-owner review,
and allow no routine bypass. Keep the existing strict status checks as well.
GitHub Enterprise Cloud's required-workflow protection authenticates the source
workflow, so a PR cannot substitute a job with the same name. Restrict organization
policy editing to trusted administrators. If this plan
is unavailable, use an independent trusted check service; these check names alone
cannot close the finding. The JSON file does not change live settings by itself.

`Build and test` selects checks and evaluates results on separate runners using
helpers checked out at the PR's exact trusted base commit. The selection helper
reads the full Git diff between the exact event base and candidate merge commits;
it never reads a moving PR file list and fails closed if either commit or the diff
is unavailable. Ordinary PRs can change `src/`, `public/`, `docs/`, `tests/`,
and the named root prose files; changes anywhere else fail the gate before
candidate tooling runs. Candidate tests run in the site job, so reviewers must
check that test changes preserve meaningful assertions. This protects workflows,
scripts, dependency manifests/lockfiles, and configuration from replacement with
false-green checks.
Renames inspect both paths. Repository quality always runs, and only prose-only
changes may skip the site build and Worker routes. The final gate rejects failed
selection, failures, cancellations, and unexpected skips. Manual and weekly
health runs select the full build and audit.

Ordinary PRs cannot change check policy. Two exact, same-repository maintenance
branches have narrow exceptions: `chore/dependency-updates` may change only the
root `package.json` and `package-lock.json`, and `fix/dependency-pr-details` may
change only `.github/workflows/deps.yml`. Both still run the checks selected from
trusted base code; dependency changes select the full site build and audit.

Beyond those branches, the gate distinguishes by author trust, read from the
pull request event's `author_association`: forks and outside or first-time
contributors fail closed when they touch policy paths. Same-repository pull
requests from trusted authors — the repository owner, an organization member,
or an invited collaborator — may change policy files such as `x`,
`astro.config.mjs`, workflow definitions, and CI scripts, because those authors
can already push to `main` directly and the pull request gate adds no protection
there; the full diff and selected checks still run for review. A main merge
deploys, so publish only authorized site changes.

`Scan for secrets` runs the checksum-pinned Gitleaks binary against the candidate's
full Git history (`fetch-depth: 0`, `--all`). The workflow creates its own built-in
rules configuration and empty ignore file outside the candidate tree and ignores
inline `gitleaks:allow` suppression comments. Candidate scan policy cannot suppress
a leak: a candidate-root `.gitleaksignore` (including a symlink) fails the scan,
because Gitleaks also loads that file despite the explicit ignore path.
The scanner never executes candidate scripts. No PR job receives
production secrets, persistent checkout credentials, or write permissions.

Neither the workflow source changes nor the settings payload have been activated
by editing this checkout. Until trusted main and organization settings are updated,
the check-definition finding remains open in the deployed repository policy.

## Release checks

Prepare dependencies and pinned workflow tools
as described in [Development](development.md#checks), then run `./x check` and
the separate `npm audit --audit-level=high` network audit. Use the
[browser checklist](development.md#browser-review) for affected pages. For host
routing changes, run `npm run test:routes` against `npm run preview`, which
covers Aro and all product subdomain redirects. CI runs this suite after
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

`./x workflows` checks action syntax and security with separately prepared,
checksum-pinned tools (`python3 scripts/ci/workflows.py --setup`).
`./x infra` covers deployment decisions and verified tool installation,
including Windows ZIP archives. `./x worker` starts the built Worker and
checks the apex and product subdomains; both CI and deployment run that same command.

Wrangler and the Cloudflare Vite plugin are updated to their patched versions.
The `fflate` override pins the compatible 0.7.5 security patch for Satori's ZIP64
parser (GHSA-px8p-9vwx-vf98), avoiding a Satori downgrade. Remove the override
when upstream resolves a patched version itself, after auditing and testing.

## Failure reporting

`Infrastructure report` watches completed CI health and Deploy runs. It runs only
trusted default-branch tooling, reads GitHub metadata, and never downloads run
artifacts or executes PR code. PRs, forks, cancelled runs, replaced main revisions,
and superseded run attempts do not raise or clear incidents. One bot-owned issue
per workflow is created on failure, updated or reopened on repeated failures,
and closed on recovery. Healthy runs stay quiet and no labels are added. Enable
GitHub Issues for this repository to use the reporter.

Repository API calls use `GITHUB_REPOSITORY`, so a rename does not require a
hard-coded metadata destination. Locally the fallback is `arocomputer/site`.

The custom workflow groups npm minor/patch updates weekly and leaves majors
manual; TypeScript's documented peer-compatibility exception remains.
Dependency PRs receive no automatic labels. CI quality and site jobs cache npm downloads using
the root lockfile; `node_modules` is installed afresh. There is no persistent build
cache to clean up, and production builds continue to install the locked
dependencies afresh.

Workflow changes activate after merging to main. Passing checks do not authorize
merging, deployment, email sending, or modifying administrator settings.
