# Privacy policy

There is one public page: `aro.computer/privacy`, titled **Aro Privacy Policy**,
rendered by `src/pages/aro/privacy.astro`. Navigation labels remain Privacy.
It is a privacy notice only, ending at Contact. Do not add website terms, an AUP,
software-license text, security manuals, or a DPA as appendices. Content lives in
`src/shared/privacy.ts`; do not maintain parallel policy pages or a directory.

Navigation calls the page Privacy. `src/shared/policy-routes.ts` maps old routes
on both hosts to the notice or a relevant privacy section. Product safety links
lead to the maintained sandboxing guide, and the old license link leads to the
license in e's repository. The Worker returns permanent redirects
with the query before the fragment. Product-host policy URLs move to the Aro
host, or `localhost` in preview. In Astro dev the Worker normalizes internal
prefixes and redirects to `/privacy`, with `no-referrer` to prevent product-based
referrer routing from sending the request back into e.

## Policy boundaries

- e's software remains governed by its repository license, not this privacy
  notice. Independent model providers are not Aro subprocessors
  merely because e can connect to them.
- Separate local files, provider/tool requests, and information actually received
  by Aro. Stable e builds use `~/.e/`, source builds `~/.e-dev/`, and `E_HOME` can
  select another directory. Verify this against e's current documentation when
  updating the safety or privacy pages.
- Website HTTPS is not a promise that local session or credential files are
  encrypted. Describe actual controls, not assumed certifications or operating
  processes. Keep the homepage's privacy answer consistent with these limits.
- There is no public DPA template or extra website agreement. If Aro introduces
  a service that processes personal data on a customer's behalf, establish the
  processing roles and necessary agreement for that actual service separately.
- Responsible-disclosure instructions and the existing safe-harbor commitment
  live in `SECURITY.md`, outside the privacy policy. The public security.txt files
  retain the security email; e's file also points to its repository policy.
- Aro's dedicated `Privacy.astro` layout uses a sticky Aro header with a smooth
  160px paper-tint fade below the navigation. There is no backdrop filter, opaque
  panel, mask boundary, or drop-shadow edge. It uses regular-weight
  locally served Archivo, a 600px prose column, and a Ghost-inspired “On this page”
  sidebar. Section names remain visible beside a continuous tick scale, with seven
  ticks per section link at a fixed 4.8px pitch, not stretched to fill the sidebar.
  Hover and keyboard focus use bold dark text without a background, border, or
  outline. Anchor-target headings do not get an outline either;
  the current section uses dark text and `aria-current="location"`. The sidebar
  stays pinned at its original top-of-page height on desktop, rather than moving
  up to a smaller sticky offset, and flows above the prose on mobile. Its offset
  is measured from the prose's document position on load, font readiness, and resize.
  Progress
  estimates reading position around 35% down the viewport and follows actual
  section boundaries, including progress through each section's ticks. In the
  last viewport of scrolling, the reading point eases lower toward the prose's
  end; final headings retain their real positions instead of being collapsed
  onto the maximum scroll offset. This estimates reading, not eye tracking. The
  highlight also honors a clicked section once its heading is visible, until
  wheel, touch, or scroll-key input signals that reading has resumed. A tapered
  highlight eases between ticks and settles when scrolling stops. Reduced motion
  tracks progress directly without easing or stretching.
  The navigation remains usable without JavaScript. Headings remain keyboard
  anchor targets, aligned to the same 35%-height reading line (at least 88px below
  the top to clear the header). Footer links
  have no underline and use dark text on hover. Section links scroll smoothly, with immediate jumps when
  reduced motion is requested.
  Spacing, not horizontal rules, separates policy sections. Each section has a
  stable named anchor; update metadata uses `#updated`. Do not add plain-language
  summary callouts until their separate design is agreed.

## Editorial approach

The October 2026 review compared the public policies of
[Ghost](https://ghost.ai/privacy), [Zed](https://zed.dev/privacy-policy),
[Tailscale](https://tailscale.com/privacy-policy), and
[GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
Use these for structure, not as proof of Aro's practices or legal compliance:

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
The October 2026 content revision is not a legal compliance certification. The
operator must confirm these items before publishing it:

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
