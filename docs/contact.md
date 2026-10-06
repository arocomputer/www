# Contact and email

Both sites take questions by email: Aro and e link `mailto:contact@aro.computer`.
Neither has a contact form or a public contact endpoint. The e contact page is
retired and `e.aro.computer/contact` redirects home. Marketing email and unsubscribe use
Resend.

## Configuration

The email code reads these from the Worker's environment (the unsubscribe
endpoint) or the shell (campaign scripts); the build never sees them. The
sender and reply addresses are plain `vars` in `wrangler.jsonc`;
everything else is a secret. Locally, copy the values you need from `.env.example` into `.dev.vars`
(git-ignored) before `npm run preview`, which copies it beside the built Worker.
In production, set each with `npx wrangler secret put NAME`. Keep real values
out of Git.

| Variable                       | Purpose                                                             |
| ------------------------------ | ------------------------------------------------------------------- |
| `RESEND_API_KEY`               | Sending key, scoped to the verified sender domain                   |
| `CONTACT_FROM`                 | Verified sender; the marketing sender's fallback                    |
| `RESEND_CONTACTS_API_KEY`      | Contact-list access; falls back to the sending key                  |
| `UNSUBSCRIBE_SECRET`           | Encrypts new unsubscribe links; signs success receipts              |
| `UNSUBSCRIBE_PREVIOUS_SECRETS` | Comma-separated retained verification keys for old links/receipts   |
| `SITE_URL`                     | Origin for outgoing email links; defaults to `https://aro.computer` |
| `MARKETING_FROM`               | Marketing sender; falls back to `CONTACT_FROM`                      |
| `MARKETING_REPLY_TO`           | Optional monitored address for replies                              |
| `MARKETING_POSTAL_ADDRESS`     | Required address inserted into marketing messages                   |

## Subscriptions and campaigns

`src/shared/email/` owns recipient-specific marketing messages, campaign
iteration, and authenticated unsubscribe links. Nothing on the sites adds subscribers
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

`/unsubscribe` is the branded confirmation flow. `/api/unsubscribe` supports
one-click unsubscribe. Success screens require a receipt tied to the token;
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

## Operator

`src/shared/operator.ts` identifies the current operator as Fischer Hunt, doing
business as Aro Computer Co. Keep legal-party names and outgoing postal
details accurate. Do not add a corporate suffix based on branding or an
assumption about incorporation.
