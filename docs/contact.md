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

| Variable                   | Purpose                                                             |
| -------------------------- | ------------------------------------------------------------------- |
| `RESEND_API_KEY`           | Sending key, scoped to the verified sender domain                   |
| `CONTACT_FROM`             | Verified sender; the marketing sender's fallback                    |
| `RESEND_CONTACTS_API_KEY`  | Contact-list access; falls back to the sending key                  |
| `UNSUBSCRIBE_SECRET`       | Signs unsubscribe links and success receipts                        |
| `SITE_URL`                 | Origin for outgoing email links; defaults to `https://aro.computer` |
| `MARKETING_FROM`           | Marketing sender; falls back to `CONTACT_FROM`                      |
| `MARKETING_REPLY_TO`       | Optional monitored address for replies                              |
| `MARKETING_POSTAL_ADDRESS` | Required address inserted into marketing messages                   |

## Subscriptions and campaigns

`src/shared/email/` owns recipient-specific marketing messages, campaign
iteration, and signed unsubscribe links. Nothing on the sites adds subscribers
now; campaigns go to the existing list. The list key should have only
the contact permissions it needs; do not give the public sending key broader
permissions for convenience.

Campaigns include only contacts whose `unsubscribed` field is explicitly false.
Each recipient gets an individual message with signed unsubscribe headers.
Every provided HTML or text body must include `{{unsubscribe_url}}` and
`{{postal_address}}`. Missing required configuration or placeholders prevents
sending. Campaign requests are spaced by 600ms.

Review the recipient list and template before a real campaign. The campaign
preview must validate without sending a message. Sending requires explicit
user authorization.

`/unsubscribe` is the branded confirmation flow. `/api/unsubscribe` supports
one-click unsubscribe. Success screens require a receipt tied to the token;
changing a query string alone must not imply a successful unsubscribe.

## Operator

`src/shared/operator.ts` identifies the current operator as Fischer Hunt, doing
business as The Aro Computer Co. Keep legal-party names and outgoing postal
details accurate. Do not add a corporate suffix based on branding or an
assumption about incorporation.
