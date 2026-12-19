# Security

Found a vulnerability, or think a credential leaked? Please tell us privately at
security@aro.computer (support@aro.computer works too). Include the affected
revision, how to reproduce it, and what impact you think it has.

Please don't put credentials, subscriber data, or exploit details in a public
issue. And while you're reproducing something, don't send real email or change
production data.

## What's in scope

- `aro.computer` and `diffuse.aro.computer`: the website.
- `api.aro.computer`: the API, including the separate Diffuse Worker and unsubscribe.
- This repository, and Aro-maintained software such as Ask and Diffuse.

Anything else, including other `aro.computer` hostnames that aren't listed here,
isn't covered. Some of those used to be ours and may not be anymore.

## Safe harbor

We won't pursue or support legal action against researchers who act in good
faith, follow this policy, avoid privacy violations and service disruption, and
give us reasonable time to respond before disclosing publicly. This authorizes
bounded research on the systems listed above. It can't authorize testing a third
party's systems, and it can't bind anyone else to this safe harbor.

To stay inside it:

- Use accounts and data you control, and test software locally where you can.
- No denial-of-service testing, social engineering, or physical attacks.
- If you come across someone else's private information, stop and report it.
  Don't copy more than you need to show the problem.
- Show a real confidentiality, integrity, or availability impact. Automated
  scanner output on its own may not establish one.
- If your reproduction includes sensitive material, contact us first so we can
  arrange a protected way to share it.

## What to expect from us

We'll acknowledge your report within five business days, keep you posted while
we investigate, and tell you when it's fixed. We'll credit you only if you want
us to.

## How the repository protects itself

- **Secrets stay on the Worker.** Runtime credentials live only on the Cloudflare
  Worker. CI builds and PR tests need no email or Cloudflare secrets.
- **Deploys are locked down.** The `Production` environment hands the deploy
  token only to the upload step, and only after an authorized merge to `main`.
  Automation runs with minimal job permissions and pinned actions.
- **Untrusted code never runs privileged.** Privileged maintenance runs trusted
  default-branch code and reads only run metadata, never contributor code or
  artifacts.
- **Every change is checked.** Required checks scan the full history for secrets,
  validate workflow syntax and security, and verify the source that changed. Full
  builds audit the locked dependency tree, and a weekly health run audits and builds even
  when nothing changed. Review dependency advisories as they come in.

In detail:

- The required checks are named `ci` and `secrets`; keep
  those names. CI picks and judges its checks with helpers from the base commit,
  apart from the runner that executes the candidate. It reads both sides of
  renames from the exact event commits, and failures, cancellations and
  unexpected skips fail the final gate. Prose-only changes skip the build.
- Product code is `app/`, `components/`, `utils/`, `api/`, `public/`, `tests/`,
  `worker.ts` and `env.d.ts`, plus the prose files at the root. Anything else is
  policy: it fails closed for forks and outside contributors, while owners,
  members and collaborators may change it in a same-repository pull request.
  Dependabot alone may also update `package.json`, the lockfile and workflow
  pins.
- The secret scan runs checksum-pinned Gitleaks with trusted rules, no candidate
  ignore file, and full history. `python3 scripts/ci/workflows.py --setup`
  installs the workflow tools with checksum verification; `./x infra` tests
  them.
- Product docs publish without a human. `sync` opens a pull request as
  the `thearobot` account and merges it once the required checks pass, with
  the exact commit it made. Its token (`BOT_TOKEN`) lives only in the
  `Automations` environment, which only `main` can use, and reaches only
  contents and pull requests on this repository and the product repositories.
  The account is a plain member: never make it an owner, since owners bypass
  the rulesets.
- `report` runs the `report` action from `arocomputer/actions`, pinned to a
  release's commit, after CI health, deploy and docs sync runs. It reads only
  run metadata, never PR artifacts. On failure it opens one issue per workflow and
  closes it on recovery; forks, PR runs, cancelled and superseded runs change
  nothing.
- `updates` rewrites the title and description of Dependabot's pull
  requests from this repository, so they say what they update, with the
  `updates` action from `arocomputer/actions`, pinned to a release's commit. Like the
  report, it reads only `main` and the pull request's metadata, and never checks
  out or runs the pull request; its token can only edit pull requests.
- `Triage` and `Labels` keep labels in Aro's shared set, with the `triage` and
  `labels` actions from `arocomputer/actions`, pinned to a release's commit. Triage labels
  pull requests by the areas in `.github/labels.json` on `main`, reading the
  changed file names through the API; it never checks out or runs the pull
  request, and its token can only label.
- GitHub blocks `pull_request_target` in public repositories by default. Two org
  Actions policies allow it for exactly `triage.yml` and `updates.yml`, and keep
  it blocked for every other workflow.
- None of this switches GitHub's protections on by itself. An administrator has
  to verify the live rulesets, code-owner review and bypass policy; never offer
  repository config as proof that a protection is deployed.

Passing checks can't prove there are no vulnerabilities. Maintainers still need
to review changes and keep production access tight.
