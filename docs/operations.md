# Operations

## Deployment and redirects

One Cloudflare Worker, `aro`, serves `aro.computer`, its subdomains, and Aro's API at
`api.aro.computer`. The API host answers a JSON identity at `/`, excludes crawlers with
its own robots policy, serves one-click unsubscribe at `/unsubscribe` and the
[Diffuse hub](#diffuse-hub) under `/diffuse`, and returns a JSON error for every other
path. It never serves website pages, static assets, or the website's redirects. The
website has no public `/api` namespace: `aro.computer/api/...` falls through like any
unknown page. The unsubscribe endpoint is an Astro route in `src/pages/api`, reached
only through the API host's internal rewrite of `/unsubscribe`. The host's behavior
(`apiResponse` in `src/worker.ts`) is checked locally on `api.localhost`.
`www` redirects to the apex; Diffuse and Wove subdomains redirect to their product
pages. The retired e page, its subpaths, and `e.aro.computer` redirect to `/products`;
retain its hostname binding for compatibility, not as an active product. These bindings
are configured in `wrangler.jsonc`. The Worker preserves old blog, policy,
`/aro`, and `/e/*` links. Public pages and assets otherwise use their actual paths.
Retired `/search`, `/tap`, and `/aft` pages redirect to their respective source
repositories, retaining query parameters. Their catalog entries and gallery
artwork remain.
Unknown page URLs redirect home; failed asset requests retain errors.

Merging to `main` runs `.github/workflows/deploy.yml`. Deploys queue, validate the
site, and check that the source commit is still current before uploading. This
last check is not atomic across GitHub and Cloudflare. The `Production` environment
requires `CLOUDFLARE_API_TOKEN` (Worker edit access) and `CLOUDFLARE_ACCOUNT_ID`.
Never deploy directly from a workstation, agent, or temporary release directory.
Production publishing runs exclusively in GitHub Actions after an authorized PR
merge to `main`. Do not run `wrangler deploy`, `npm run deploy`, or equivalent
publishing commands locally. Use local builds and previews for verification;
let the Deploy workflow publish the reviewed commit.

Before release, run the [complete contributor checks](contributing.md#check-changes).
Builds need no runtime email credentials. The API custom domain in `wrangler.jsonc`
provisions its DNS binding and certificate when deployed; it uses the same Worker
runtime, secrets, and unsubscribe keyring as the website.

### Diffuse hub

`src/server/diffuse.ts` serves Diffuse's hosted GitHub App surface under `/diffuse`
on the API host. Only what works without storage or App credentials exists. Answers
are JSON with the API headers, except the two redirects:

| Route                                    | Behavior                                                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `GET /diffuse`, `/diffuse/health`        | `200 {"status":"ok"}`; HEAD also works                                                                                       |
| `POST /diffuse/github/webhook`           | Verifies `X-Hub-Signature-256` over the raw body (1 MiB cap, else 413) with `DIFFUSE_WEBHOOK_SECRET`; `ping` 200, others 202 |
| `GET /diffuse/github/setup`, `/callback` | `302` to `https://diffuse.aro.computer/`, dropping the query so an OAuth `code` is never forwarded or logged                 |
| anything else                            | `404 {"error":"Not found"}`; other methods on known routes get `405` with `Allow`                                            |

Without `DIFFUSE_WEBHOOK_SECRET` the webhook answers `503 {"error":"not configured"}`
and verifies nothing. Verified events are acknowledged and discarded: there is no
storage, so processing and deduplication on `X-GitHub-Delivery` are not built. The
setup and callback URLs are placeholders. Handlers never log bodies, signatures, or
secrets.

The GitHub App is not registered yet. To go live, the owner generates the secret
(`openssl rand -base64 32`), enters it in the App's webhook settings, and sets the
same value on Worker `aro` with `npx wrangler secret put DIFFUSE_WEBHOOK_SECRET`.
Verify with a `ping` delivery from the App's settings: expect `200` in GitHub's
delivery log. Until then the webhook answers 503.

## Local preview and route checks

Use `npm run dev` for editing pages. Host redirects, the API host, and response
headers must also be checked through the built Worker. The preview helper removes
configured routes from a generated configuration so explicit Host headers remain
available for these checks. From the repository root:

```sh
npm run build
# In one terminal; extra arguments pass through to Wrangler.
node scripts/preview.mjs --port 8791
# In another terminal:
ROUTING_TEST_ORIGIN=http://localhost:8791 npm run test:routes
BROWSER_TEST_ORIGIN=http://localhost:8791 npm run test:browser
```

The port override is useful when another checkout already has a preview running.
`npm run test:worker` instead starts and stops its own preview on port 8787; keep
that port free when running it or `./x check`. Browser tests need the separately
installed browser described in the [contributor guide](contributing.md#check-changes). Run the
routing suite with the default public email origins and without provider credentials;
its assertions expect that configuration. Use a separate preview for manual
email tests with local-origin overrides or test-service credentials.

For manual host checks, send the Host header explicitly, for example
`curl -I -H 'Host: diffuse.localhost:8791' http://localhost:8791/`.
Expect a 308 to the local `/diffuse` route, retaining the preview port. An API-host
request must return the API response or JSON error, never website HTML. Verify
status and headers as well as the destination. Include the port in a manual Host
header; omitting it also removes it from the redirect. Rebuild after source changes;
preview serves the built output, not the live Astro source. Do not edit generated
`dist/server/wrangler.preview.json`; the helper recreates it on startup.

## Crawler access

`public/robots.txt` owns the website's crawl policy; `/robots` presents it for
people. API host responses send `X-Robots-Tag: noindex, nofollow`. These declarations do not establish deployed
crawler access.

When a crawler cannot reach a public page, inspect Cloudflare Security Events for
the request and check WAF rules, bot challenges, AI crawler blocking, and managed
robots settings. Verify the crawler's actual identity rather than trusting its
user-agent. Keep static content and indexing directives readable without
JavaScript. For source metadata changes, use the [contributor guide](contributing.md#maintain-discovery-and-metadata).

## Release verification and recovery

After an authorized merge, follow the Deploy workflow for that exact main commit.
Check that the upload step ran: a superseded commit can finish successfully while
skipping publication. Confirm the current deploy in Cloudflare, then check the
affected public route, its artwork, and any changed redirect or API response.
A green local build alone does not confirm publication.

If deployment fails, inspect the failed step before retrying. A validation or
credential failure needs its cause resolved; a superseded revision should give
way to the newer main deployment. If published application code needs reverting,
prepare a focused revert through the same review and authorized-merge workflow
and let Actions publish the new main commit. Re-running an old workflow does not
bypass the current-source guard. Do not use a local deploy as a recovery shortcut.

## Repository protections

Keep the required check names `Build and test` and `Scan for secrets`. CI selects
checks and evaluates their results using trusted base-commit helpers, separate
from the runner executing candidate code. Selection reads both sides of renames
from the exact event commits. Failures, cancellations, and unexpected skips fail
the final gate. Repository quality always runs; prose-only changes can skip the
site build. Manual and scheduled health runs select all checks.

Policy changes from forks and outside contributors fail closed. Same-repository
PRs from owners, members, and collaborators may change policy for review. The
automation exception permits Dependabot updates to package manifests, lockfiles,
asset requirements, and Actions pins. See [Dependency updates](#dependency-updates).

The secret scanner uses checksum-pinned Gitleaks with trusted rules, no candidate
ignore file, and full history. PR jobs receive no production secrets or persistent
checkout credentials. Workflow tools are installed with checksum verification by
`python3 scripts/ci/workflows.py --setup` and tested by `./x infra`.

Check names and `.github/ruleset.json` do not establish active
GitHub protections. An administrator must verify the live rulesets, authenticated
trusted workflows, code-owner review, approval requirements, and bypass policy.
Do not represent repository configuration as proof of deployed protection.

`Infrastructure report` runs trusted main tooling after CI health/deploy runs.
It does not execute PR artifacts. A bot-owned issue per workflow opens on failure
and closes on recovery; healthy runs stay quiet. Forks, PR runs, cancelled runs,
and superseded revisions/attempts do not change incidents. GitHub Issues must be
available. Preserve this boundary when changing automation.

The `fflate` override retains Satori's compatible 0.7.5 security fix
(GHSA-px8p-9vwx-vf98); remove it only after upstream resolves a patched dependency
and the audit/build pass. Review other overrides against their actual consumers.

## Dependency updates

Dependabot opens one weekly pull request for dependency and GitHub Actions updates. Review changes and required checks before merging.

TypeScript stays on `~6.0.3` while typescript-eslint requires `>=4.8.4 <6.1.0`.
Dependabot ignores TypeScript `>=6.1.0` until that peer requirement supports newer
versions; review the ignore rule when upgrading typescript-eslint.

## Changes and release authority

Branch from `origin/main`, describe final behavior and validation, and retain
accurate attribution. Open PRs only when requested. Do not push to main,
force-push, bypass checks, merge, or send campaigns without authorization.
Direct Cloudflare deployment is prohibited; deployment belongs to GitHub Actions.
Runtime secrets are set with `wrangler secret put`, never committed or included
in screenshots or logs. Preserve the historical Durable Object migration entries
in `wrangler.jsonc`; they retire the old rate limiter in deployed environments.

## Contact and email

Aro takes questions by email at `mailto:contact@aro.computer`. There is no
contact form or public contact endpoint. Marketing email and unsubscribe use Resend.

### Configuration

The email code reads these from the Worker's environment (the unsubscribe
endpoint) or the shell (campaign scripts). Builds require none of these credentials.
API keys and unsubscribe keys are secrets; addresses and origins are configuration.
The sender and reply addresses have defaults in `wrangler.jsonc`.

For an isolated built-Worker test, build first, then copy only the needed example
values into a git-ignored `.env.preview` and run
`node scripts/preview.mjs --port 8791 --env-file .env.preview`.
Use test-service credentials and set `SITE_URL=http://localhost:8791` and
`API_URL=http://api.localhost:8791` so test links stay local. The preview helper
does not copy environment files. Restart it after changing configuration.
Astro/Wrangler can load root `.env` or `.dev.vars` during development/build setup;
do not assume those files isolate secrets from the build process. Keep real
credentials out of Git and build environments. In production, provision secret
values with `npx wrangler secret put NAME`; never put them in `vars` or logs.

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

`src/server/email/` owns recipient-specific marketing messages, campaign
iteration, and authenticated unsubscribe links. Nothing on the site adds subscribers
now; campaigns go to the existing list. The list key should have only
the contact permissions it needs; do not give the public sending key broader
permissions for convenience.

Campaigns include only contacts whose `unsubscribed` field is explicitly false.
Each recipient gets an individual message with encrypted unsubscribe tokens in its headers.
Every provided HTML or text body must include `{{unsubscribe_url}}` and
`{{postal_address}}`. Missing required configuration or placeholders prevents
sending. Campaign requests are spaced by 600ms.

Review the recipient list and template before a real campaign. The campaign
preview must validate without sending a message. Sending requires explicit
user authorization.

`aro.computer/unsubscribe` is the branded confirmation flow.
`api.aro.computer/unsubscribe` supports one-click unsubscribe. New email headers
use that URL; `API_URL` can override its origin in isolated test environments.
Previously delivered `aro.computer/api/unsubscribe` links no longer reach the
handler: the website has no `/api` namespace, so a GET redirects home and a POST
is a 404. Mail providers must not need to follow a POST redirect, so keep the API
host serving `/unsubscribe` for as long as delivered emails must work.
A safe GET on the API endpoint opens the branded confirmation on the website. Success screens require a receipt tied to the token;
changing a query string alone must not imply a successful unsubscribe.

A one-click POST needs only its authenticated URL, with no session, redirect, or
extra confirmation. It returns an empty HTTP 200 only after Resend accepts the
idempotent opt-out update. Missing configuration, provider errors, timeouts, and
network failures return an empty 503 with `Retry-After: 60`; invalid/missing tokens
return an empty 400 when configured. A 503 never claims consent changed. Providers
may retry the same URL; actual retry schedules depend on the provider. Failures
log only a generic reason or HTTP status, never tokens, addresses, credentials,
or provider response bodies. Monitor these Worker errors and investigate repeated
failures; no durable retry queue is maintained. The branded error page keeps the
valid token and offers another POST, with email support as a fallback. GET never
changes consent. The branded page sends `Referrer-Policy: no-referrer` and disables
caching so navigation does not disclose its bearer token.

New links use randomized, versioned AES-256-GCM tokens (`v1`), with a dedicated key
derived from `UNSUBSCRIBE_SECRET` and an authenticated version context. Decoding
the URL reveals ciphertext rather than an address. Tokens and receipts have no
expiry so old messages remain usable. Keep `UNSUBSCRIBE_SECRET` unchanged for the
initial rollout: verification still accepts already-issued base64url/HMAC tokens
and their receipts, but no new readable tokens are minted. Previously delivered
legacy links still expose their original address; encryption cannot retract
copies in mailboxes, logs, or browser history. All unsubscribe URLs remain bearer
capabilities and should be excluded from request/analytics logs.

Generate high-entropy keys with `openssl rand -base64 32`. Before rotating the
current secret, add its exact value to the comma-separated Worker secret
`UNSUBSCRIBE_PREVIOUS_SECRETS`, retaining any older keys, and configure the same
keyring for campaign tools. Then set the new `UNSUBSCRIBE_SECRET` on both the
Worker and campaign environment. Old keys are verification-only; new tokens and
receipts always use the current key. Since links do not expire, removing any
retained key invalidates links/receipts that depend on it. Keep all unrevoked keys
for as long as their messages must work. A compromised key must be removed even
though its links will stop working; provide the email support fallback and new
links where appropriate. Never mint more links with a compromised key.

### Operator

`src/content/operator.ts` identifies the current operator as Fischer Hunt, doing
business as Aro Computer Co. Keep legal-party names and outgoing postal
details accurate. Do not add a corporate suffix based on branding or an
assumption about incorporation.
