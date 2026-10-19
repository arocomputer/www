# Security

Report suspected credential exposure or a vulnerability privately to
security@aro.computer (or support@aro.computer). Include the affected revision, reproduction steps, and
impact. Do not place credentials, subscriber data, or exploit details in a public
issue. Do not send real email or change production data while reproducing a bug.

## Responsible disclosure

We will not pursue or support legal action against researchers who act in good
faith, follow this policy, avoid privacy violations and service disruption, and
give us reasonable time to respond before disclosing publicly. This authorizes
bounded research on Aro-operated websites, Aro-maintained software including e
and Diffuse, and systems Aro operates; it cannot authorize testing a third party's
systems or bind another party to this safe harbor.

Use accounts and data you control and test software locally where possible. Do
not perform denial-of-service testing, social engineering, or physical attacks.
Stop if you unexpectedly encounter another person's private information and
report the issue without copying more than necessary to demonstrate it. Reports
should describe a confidentiality, integrity, or availability impact; automated
scanner output alone may not establish one. Contact us to arrange protected
sharing before sending sensitive reproduction material.

We will acknowledge reports within five business days, provide investigation
updates, and let the reporter know when an issue is resolved. We credit a report
only with the reporter's permission.

## Repository safeguards

The Worker owns runtime credentials. CI builds and PR tests need no email or
Cloudflare secrets. The Production environment scopes the deployment token to
the upload step; repository automation uses minimal job permissions and pinned
actions. Privileged maintenance executes trusted default-branch code and reads
run metadata, never contributor code or artifacts.

The required checks scan repository history for secrets, validate workflow syntax
and security, and verify affected source. Full builds audit the locked npm tree;
weekly health runs audit and build even when no code changes. Review dependency
advisories and retain the compatible fflate patch until upstream resolves it.

See [Deployment](docs/deployment.md) for permissions, environments, failure
reporting, and activation. Passing checks cannot guarantee the absence of every
vulnerability; maintainers must review changes and restrict production access.
