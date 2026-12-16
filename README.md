# Aro

The code behind [aro.computer](https://aro.computer): one Cloudflare Worker that
serves Aro's API at `api.aro.computer` (the Diffuse hub and one-click unsubscribe)
and host redirects. The website itself is being rebuilt from scratch; nothing of
the previous site remains here, and the framework for the new one is still open.

## Develop

Use Node.js 22.23.4 or newer, npm, and Python 3. Builds need no email credentials.

```sh
./x setup
npx wrangler dev
```

## Check changes

```sh
./x check
```

This runs formatting, workflow validation, infrastructure tests, lint, type checks,
API and email tests, a dry-run Worker bundle, and the Worker contract tests.
`./x help` lists individual stages. Checks do not install dependencies or format
source. The dependency audit is separate: `npm audit --audit-level=high`.

## Code map

| Location                          | Responsibility                                                     |
| --------------------------------- | ------------------------------------------------------------------ |
| `src/worker.ts`                   | Host routing and the API host                                      |
| `src/server`                      | The Diffuse hub and email: campaigns, unsubscribe links, one-click |
| `tests`                           | API, email, and Worker contract tests                              |
| `scripts/ci`, `.github/workflows` | Trusted validation tooling and deployment                          |

## Guides

- [Operations](docs/operations.md): hosts, email, deployment, recovery, and CI.
- [AGENTS.md](AGENTS.md): repository instructions for coding agents.

Production deployment belongs to GitHub Actions after an authorized merge to
`main`. Release authority and procedures are in [Operations](docs/operations.md#changes-and-release-authority).

This repository is proprietary; see [LICENSE](LICENSE). Products have their own
licenses. Support: support@aro.computer. Report vulnerabilities through
[SECURITY.md](SECURITY.md).
