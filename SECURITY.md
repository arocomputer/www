# Security

Report suspected credential exposure or a vulnerability privately to
support@aro.computer. Include the affected revision, reproduction steps, and
impact. Do not place credentials, subscriber data, or exploit details in a public
issue. Do not send real email or change production data while reproducing a bug.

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
