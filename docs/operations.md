# Operations

The API, email, deploying, and CI. How the pieces fit together, from a request
to a page, is in [The stack](stack.md).

## Deployment

One Cloudflare Worker, `aro`, serves the website and the API; how a request
finds its way is in [The stack](stack.md#a-requests-path).

Merging to `main` runs `.github/workflows/deploy.yml`. Deploys queue up, validate
the code, and check that the commit is still the latest before uploading. That
last check isn't atomic across GitHub and Cloudflare. The `Production`
environment needs `CLOUDFLARE_API_TOKEN` (Worker edit access) and
`CLOUDFLARE_ACCOUNT_ID`.

**Never deploy from a workstation, an agent, or a temporary release directory.**
Production publishing happens only in GitHub Actions, after an authorized PR
merge to `main`. Don't run `wrangler deploy`, `npm run deploy`, or anything
equivalent locally. Build and preview locally to check your work, and let the
Deploy workflow publish the reviewed commit.

Before a release, run `./x check`. Builds don't need any email credentials. The
API's and the download address's custom domains in `wrangler.jsonc` set up
their DNS and certificates when deployed, and they share the Worker's runtime,
secrets, and unsubscribe keyring.

### Diffuse hub

`api/diffuse.ts` serves Diffuse's hosted GitHub App surface under `/diffuse` on
the API host. Only the parts that work without storage or App credentials exist
so far. Answers are JSON with the API headers, except for the two redirects:

| Route                                    | Behavior                                                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `GET /diffuse`, `/diffuse/health`        | `200 {"status":"ok"}`; HEAD also works                                                                                       |
| `POST /diffuse/github/webhook`           | Verifies `X-Hub-Signature-256` over the raw body (1 MiB cap, else 413) with `DIFFUSE_WEBHOOK_SECRET`; `ping` 200, others 202 |
| `GET /diffuse/github/setup`, `/callback` | `302` to `https://diffuse.aro.computer/`, dropping the query so an OAuth `code` is never forwarded or logged                 |
| anything else                            | `404 {"error":"Not found"}`; other methods on known routes get `405` with `Allow`                                            |

Without `DIFFUSE_WEBHOOK_SECRET`, the webhook answers
`503 {"error":"not configured"}` and verifies nothing. Verified events are
acknowledged and thrown away: there's no storage yet, so processing and
deduplication on `X-GitHub-Delivery` aren't built. The setup and callback URLs are
placeholders. Handlers never log bodies, signatures, or secrets.

The GitHub App isn't registered yet. To go live:

1. The owner generates a secret: `openssl rand -base64 32`.
2. Enter it in the App's webhook settings.
3. Set the same value on Worker `aro`:
   `npx wrangler secret put DIFFUSE_WEBHOOK_SECRET`.
4. Send a `ping` delivery from the App's settings and expect `200` in GitHub's
   delivery log.

Until then, the webhook answers 503.

## Local checks

`./x check` runs formatting, workflow policy, the CI tooling's tests, lint, types,
the API and email tests, the production build with a dry-run Worker bundle
(`./x build`), and the Worker routing tests (`./x worker`).

The Worker tests call `routeRequest` in `api/hosts.ts` directly, with no secrets
set and a stand-in website. That means they need no build and no running server,
and their assertions expect exactly that setup.

To poke at it by hand, build once (`npm run build`), then run `npx wrangler dev`.
Heads up: `wrangler dev` replaces the Host header with its own, so every request
looks like the website. To act as the API host, run a second copy with
`npx wrangler dev --port 8788 --local-upstream api.localhost`. An API-host request
must come back as the API response or a JSON error.

API responses send `X-Robots-Tag: noindex, nofollow`, and the API host's own
`/robots.txt` disallows everything.

## Release verification and recovery

After an authorized merge, follow the Deploy workflow for that exact `main`
commit:

1. Check that the upload step actually ran. A superseded commit can finish green
   while skipping publication.
2. Confirm the current deploy in Cloudflare.
3. Check the affected route, plus any redirect or API response you changed.

A green local build alone doesn't prove anything was published.

If a deploy fails, read the failed step before retrying. A validation or
credential failure needs its cause fixed; a superseded revision should just give
way to the newer `main` deploy. If published code needs reverting, prepare a
focused revert through the same review and authorized-merge workflow, and let
Actions publish the new `main` commit. Re-running an old workflow doesn't get
around the current-source guard, and a local deploy is never a recovery shortcut.

## Repository protections

Keep the required check names `Build and test` and `Scan for secrets`.

- CI selects checks and judges their results with trusted helpers from the base
  commit, kept apart from the runner executing the candidate code.
- Selection reads both sides of renames from the exact event commits.
- Failures, cancellations, and unexpected skips fail the final gate.
- Repository quality always runs. Prose-only changes can skip the build. Manual
  and scheduled health runs select every check.

Product code is the site and API at the root (`app/`, `components/`, `utils/`,
`api/`, `public/`, `worker.ts`, `env.d.ts`) plus `docs/` and `tests/`. Changes to
anything else are policy changes. Those fail closed for forks and outside
contributors. Same-repository PRs from owners, members, and collaborators may
change policy for review. The one automation exception lets Dependabot update
package manifests, lockfiles, and Actions pins (see
[Dependency updates](#dependency-updates)).

The secret scanner uses checksum-pinned Gitleaks with trusted rules, no candidate
ignore file, and full history. PR jobs get no production secrets and no
persistent checkout credentials. `python3 scripts/ci/workflows.py --setup`
installs the workflow tools with checksum verification, and `./x infra` tests
them.

Check names and `.github/ruleset.json` don't turn on GitHub protections by
themselves. An administrator has to verify the live rulesets, authenticated
trusted workflows, code-owner review, approval requirements, and bypass policy.
Never present repository config as proof that a protection is actually deployed.

`Infrastructure report` runs trusted `main` tooling after CI health and deploy
runs; it never executes PR artifacts. On failure it opens one bot-owned issue per
workflow, and closes it on recovery. Healthy runs stay quiet. Forks, PR runs,
cancelled runs, and superseded revisions or attempts don't change incidents.
GitHub Issues must be available. Keep this boundary when you change automation.

## Dependency updates

Dependabot opens one weekly pull request for dependency and GitHub Actions
updates. Review the changes and required checks before merging.

TypeScript stays on `~6.0.3` while typescript-eslint requires `>=4.8.4 <6.1.0`.
Dependabot ignores TypeScript `>=6.1.0` until that peer requirement allows newer
versions. Revisit the ignore rule when you upgrade typescript-eslint.

OpenNext pins a minimum Wrangler version (currently 4.160.1). Upgrade the two
together.

## Changes and release authority

- Branch from `origin/main`, describe the final behaviour and how you checked it,
  and keep attribution accurate.
- Open PRs only when asked.
- Don't push to `main`, force-push, bypass checks, merge, or send campaigns
  without authorization.
- Deploying to Cloudflare directly is off-limits; deploys belong to GitHub
  Actions.
- Runtime secrets are set with `wrangler secret put`. Never commit them or let
  them show up in screenshots or logs.
- Keep the historical Durable Object migration entries in `wrangler.jsonc`. They
  retire the old rate limiter in deployed environments.

## Contact and email

Questions come in by email at `mailto:contact@aro.computer`. There's no contact
form and no public contact endpoint. Marketing email and unsubscribe go through
Resend.

### Configuration

The email code reads these from the Worker's environment (the unsubscribe
endpoint) or the shell (campaign scripts). Builds need none of them. API keys and
unsubscribe keys are secrets; addresses and origins are just configuration. The
sender and reply addresses have defaults in `wrangler.jsonc`.

To test the Worker in isolation, copy only the values you need from the example
into a git-ignored `.dev.vars` and run `npx wrangler dev`. Use test-service
credentials, and set `SITE_URL=http://localhost:8787` and
`API_URL=http://api.localhost:8787` so test links stay local. Restart after you
change configuration.

Wrangler can load a root `.env` or `.dev.vars` during development and builds, so
don't assume those files keep secrets away from the build. Keep real credentials
out of Git and build environments. In production, set secret values with
`npx wrangler secret put NAME`, never in `vars` or logs.

| Variable                       | Purpose                                                              |
| ------------------------------ | -------------------------------------------------------------------- |
| `RESEND_API_KEY`               | Sending key, scoped to the verified sender domain                    |
| `CONTACT_FROM`                 | Verified sender; the marketing sender's fallback                     |
| `RESEND_CONTACTS_API_KEY`      | Contact-list access; falls back to the sending key                   |
| `UNSUBSCRIBE_SECRET`           | Encrypts new unsubscribe links; signs success receipts               |
| `UNSUBSCRIBE_PREVIOUS_SECRETS` | Comma-separated retained verification keys for old links/receipts    |
| `SITE_URL`                     | Origin for outgoing email links; defaults to `https://aro.computer`  |
| `API_URL`                      | One-click unsubscribe origin; defaults to `https://api.aro.computer` |
| `MARKETING_FROM`               | Marketing sender; falls back to `CONTACT_FROM`                       |
| `MARKETING_REPLY_TO`           | Optional monitored address for replies                               |
| `MARKETING_POSTAL_ADDRESS`     | Required address inserted into marketing messages                    |
| `DIFFUSE_WEBHOOK_SECRET`       | GitHub App webhook secret for the [Diffuse hub](#diffuse-hub)        |

### Subscriptions and campaigns

`api/email/` owns recipient-specific marketing messages, campaign iteration,
authenticated unsubscribe links, and the one-click endpoint (`endpoint.ts`).
Nothing adds subscribers right now; campaigns go to the existing list. Give the
list key only the contact permissions it needs, and don't widen the public
sending key's permissions for convenience.

How campaigns behave:

- They include only contacts whose `unsubscribed` field is explicitly false.
- Each recipient gets their own message, with encrypted unsubscribe tokens in its
  headers.
- Every HTML or text body must include `{{unsubscribe_url}}` and
  `{{postal_address}}`. Missing configuration or placeholders stop the send.
- Requests are spaced 600ms apart.

Review the recipient list and template before a real campaign. The campaign
preview must validate without sending anything. **Sending needs explicit
authorization from the owner.**

### Unsubscribing

There are two ways out, and both must keep working:

- **`aro.computer/unsubscribe`** is the branded confirmation page on the website
  (`app/unsubscribe`). Opening it changes nothing, because email scanners and
  link prefetchers open links. Its form POSTs the token, and it shows success
  only with a valid receipt tied to that token. Changing the query string alone
  must never look like a successful unsubscribe. On an error it keeps the valid
  token and offers another POST, with email support as a fallback. The page sends
  `Referrer-Policy: no-referrer` and turns off caching, so navigation can't leak
  its bearer token.
- **`api.aro.computer/unsubscribe`** is one-click unsubscribe, and new email
  headers use it (`API_URL` can point it elsewhere in test environments). A safe
  GET there sends people to the branded page above.

Old `aro.computer/api/unsubscribe` links no longer reach the handler: the website
has no `/api` namespace, so they get its 404 page. Mail providers mustn't have to
follow a POST redirect, so keep the API host serving `/unsubscribe` for as long as
delivered emails need to work.

A one-click POST needs only its authenticated URL: no session, redirect, or extra
confirmation.

- It returns an empty HTTP 200 only after Resend accepts the idempotent opt-out.
- Missing configuration, provider errors, timeouts, and network failures return
  an empty 503 with `Retry-After: 60`. A 503 never claims consent changed.
- Invalid or missing tokens return an empty 400 (when configured).
- Providers may retry the same URL; real retry schedules depend on the provider.
- Failures log only a generic reason or HTTP status, never tokens, addresses,
  credentials, or provider response bodies.

Watch for these Worker errors and look into repeated failures; there's no durable
retry queue.

### Unsubscribe keys

New links use randomized, versioned AES-256-GCM tokens (`v1`), with a dedicated
key derived from `UNSUBSCRIBE_SECRET` and an authenticated version context.
Decoding the URL shows ciphertext, not an address. Tokens and receipts never
expire, so old messages keep working.

Keep `UNSUBSCRIBE_SECRET` unchanged for the initial rollout. Verification still
accepts already-issued base64url/HMAC tokens and their receipts, but no new
readable tokens are minted. Legacy links that were already delivered still expose
their original address; encryption can't take back copies sitting in mailboxes,
logs, or browser history. Every unsubscribe URL is a bearer capability, so keep
them out of request and analytics logs.

To rotate the key:

1. Generate a new high-entropy key: `openssl rand -base64 32`.
2. Add the current secret's exact value to the comma-separated Worker secret
   `UNSUBSCRIBE_PREVIOUS_SECRETS`, keeping any older keys, and give the campaign
   tools the same keyring.
3. Set the new `UNSUBSCRIBE_SECRET` on both the Worker and the campaign
   environment.

Old keys only verify; new tokens and receipts always use the current key. Because
links don't expire, removing a retained key breaks every link and receipt that
depends on it, so keep all unrevoked keys for as long as their messages need to
work. A compromised key is the exception: remove it even though its links will
stop working, offer the email support fallback and new links where appropriate,
and never mint more links with it.

### Operator

The current operator is Fischer Hunt, doing business as Aro Computer Co. Keep
legal-party names and outgoing postal details accurate. Don't add a corporate
suffix based on branding or a guess about incorporation.
