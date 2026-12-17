# Security

Found a vulnerability, or think a credential leaked? Please tell us privately at
security@aro.computer (support@aro.computer works too). Include the affected
revision, how to reproduce it, and what impact you think it has.

Please don't put credentials, subscriber data, or exploit details in a public
issue. And while you're reproducing something, don't send real email or change
production data.

## What's in scope

- `aro.computer` and `diffuse.aro.computer`: the website.
- `api.aro.computer`: the API, including the Diffuse hub and unsubscribe.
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
  builds audit the locked npm tree, and a weekly health run audits and builds even
  when nothing changed. Review dependency advisories as they come in.

The details (permissions, environments, failure reporting, and how protections
get switched on) are in
[Operations](docs/operations.md#repository-protections).

Passing checks can't prove there are no vulnerabilities. Maintainers still need
to review changes and keep production access tight.
