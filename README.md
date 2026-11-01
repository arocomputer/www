# Aro website

One Astro site and Cloudflare Worker for [aro.computer](https://aro.computer).
Product subdomains redirect into the site. The same Worker serves the API at
`aro.computer/api`, separately from website pages and assets. `api.aro.computer` is a
separate Worker.

## Develop

Use Node.js 22+, npm, and Python 3. Builds need no email credentials.

```sh
./x setup
npm run dev
```

Dev serves <http://localhost:4321>. `npm run preview` builds and serves the actual
Worker at <http://localhost:8787>. See [Operations](docs/operations.md#local-preview-and-route-checks)
for other ports and host-routing checks.

## Check changes

```sh
./x check
```

This runs formatting, workflow validation, infrastructure tests, lint, type checks,
behavior tests, build, and built-Worker routing tests. `./x help` lists individual
stages. Checks do not install dependencies or format source. Browser checks and
the dependency audit are separate; see [Contributing](docs/contributing.md#check-changes)
for commands and checks appropriate to each change.

## Code map

| Location                                      | Responsibility                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| `src/pages`, `src/content`                    | Public routes, product catalog, articles, translations, and policy text   |
| `src/layouts`, `src/components`, `src/styles` | Document shell, reusable interfaces, and appearance                       |
| `src/assets`, `public`, `scripts/assets`      | Imported artwork, stable public assets, and generators                    |
| `src/lib`                                     | Shared image preparation, metadata, gallery geometry, and routing helpers |
| `src/worker.ts`, `src/server/email`           | Host routing, API separation, and authenticated email operations          |
| `tests`, `scripts/ci`, `.github/workflows`    | Regression checks, trusted validation tooling, and deployment             |

Routes mirror public URLs. The Worker preserves retired paths as redirects;
keep published links stable when changing routes.

## Guides

- [Contributing](docs/contributing.md): add products, writing, pages, and languages; verify changes.
- [Design](docs/design.md): visual identity, content restraint, and interaction decisions.
- [Assets](docs/assets.md): choose formats, convert artwork, and rebuild generated assets.
- [Operations](docs/operations.md): previews, hosts, email, deployment, and recovery.
- [Privacy](docs/privacy.md): maintain the notice from verified practices.
- [AGENTS.md](AGENTS.md): repository instructions for coding agents.

Production deployment belongs to GitHub Actions after an authorized merge to
`main`. Release authority and procedures are in [Operations](docs/operations.md#changes-and-release-authority).

This repository is proprietary; see [LICENSE](LICENSE). Products have their own
licenses. Support: support@aro.computer. Report vulnerabilities through
[SECURITY.md](SECURITY.md).
