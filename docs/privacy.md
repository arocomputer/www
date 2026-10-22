# Privacy policy

There is one public page: `aro.computer/privacy`, titled **Aro Privacy Policy**,
rendered by `src/pages/privacy.astro`. Navigation labels remain Privacy.
It is a privacy notice only, ending at Contact. Do not add website terms, an AUP,
software-license text, security manuals, or a DPA as appendices. Content lives in
`src/content/privacy.ts`; do not maintain parallel policy pages or a directory.

Navigation calls the page Privacy. `src/lib/redirects.ts` maps old Aro
routes to the notice or a relevant privacy section, preserving queries before
fragments. Product subdomains redirect to maintained pages; retired e links lead
to the current product catalog. Product licenses and documentation live in their
respective repositories.

## Policy boundaries

- The retired e project's software remains governed by its repository license,
  not this privacy notice. Independent model providers are not Aro subprocessors
  merely because e can connect to them.
- Separate local files, provider/tool requests, and information actually received
  by Aro. Stable e builds use `~/.e/`, source builds `~/.e-dev/`, and `E_HOME` can
  select another directory. Verify this against e's current documentation when
  maintaining privacy information for existing installations.
  Retirement removes product promotion, not the privacy commitments to those users.
- Website HTTPS is not a promise that local session or credential files are
  encrypted. Describe actual controls, not assumed certifications or operating
  processes. Keep public product descriptions consistent with these limits.
- There is no public DPA template or extra website agreement. If Aro introduces
  a service that processes personal data on a customer's behalf, establish the
  processing roles and necessary agreement for that actual service separately.
- Responsible-disclosure instructions and the existing safe-harbor commitment
  live in `SECURITY.md`, outside the privacy policy. The public security.txt file
  retains the security email.

## Editorial approach

Maintain the notice from verified Aro practices, not another company's policy.

- Identify the actual operator once, define Aro/we/us, then use those names.
  Websites and subdomains are scope, not separate legal parties. Mention the
  domain and its subdomains once instead of repeatedly listing hostnames.
- Explain information collected, purposes, providers, retention, security, rights,
  and contact. Keep tool guidance in product documentation and the software's
  license in its repository, rather than putting either in the privacy notice.
- Keep distinctions that affect information flows: local files, a chosen model
  provider, and information Aro actually receives are not interchangeable.
- Use direct public-facing statements rather than internal drafting warnings.
  Do not copy another company's retention deadlines, transfer certifications,
  provider contracts, or telemetry promises. Preserve affirmative opt-in for any
  future Aro model training and the ability to decline without losing access.
- Use the existing legal contact unless a dedicated privacy mailbox has been
  configured and verified. Do not invent a postal address, DPO, or representative.

## Before publishing a policy revision

Source review cannot verify deployed settings, contracts, or business processes.
The operator must confirm these items before publishing a revision:

- The legal operator, business contact details, and applicable jurisdictions.
  Assess GDPR, California, and other applicable
  privacy and consumer obligations with counsel; do not infer applicability from
  a visitor's location alone.
- The actual Cloudflare logging fields, access, retention, security-cookie
  configuration, and exclusion of unsubscribe bearer tokens from logs. Worker
  observability is enabled; inspect deployed settings rather than assuming that
  token-handling application code controls infrastructure request logs.
- Resend's configured retention, delivery tracking settings, data locations, and
  contracts. The existing mailing list's lawful consent records, unsubscribe
  behavior, and suppression-record retention. No live campaign is authorized by
  a policy review.
- The provider operating the contact, support, legal, and security mailboxes,
  including its retention, access, transfers, and disclosure requirements. The
  notice must accurately describe the service-provider categories used for
  correspondence as well as hosting and marketing email.
- A workable deletion process for correspondence, attachments, provider-held
  records, and backups. The policies use record-specific retention criteria;
  replace them with actual periods when agreed and operationally enforced, not
  invented deadlines.
- The safeguards that actually apply to each international transfer and how a
  requester can obtain details. Where SCCs are needed, select and execute the
  correct modules and complete annexes; a generic reference is not execution.
- If a processor service is introduced, obtain legal review of its actual scope,
  agreement, locations, subprocessors, security measures, and deletion schedule
  before accepting customer data. Do not publish a hypothetical DPA as a shortcut.
- That the security inbox is reachable and the acknowledgment commitment in
  `SECURITY.md` can be met. Safe harbor does not authorize testing an independent
  provider's systems.

Use the actual revision date, preserve existing public routes, and review links
and navigation at desktop and mobile widths. Do not deploy legal revisions or
represent that contractual obligations have been verified without authorization.
