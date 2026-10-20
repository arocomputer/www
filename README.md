# Aro websites

The `@arocomputer/aro` package deploys one Cloudflare Worker for
[aro.computer](https://aro.computer). Diffuse, e, and Wove live at `/diffuse`,
`/e`, and `/wove`; their product subdomains are redirects only.

## Run locally

Use Node.js 22 or newer.

```sh
./x setup
npm run dev
```

- Aro: <http://localhost:4321>
- Products: `/diffuse`, `/e`, and `/wove`

`npm run preview` builds and serves the Worker itself at
<http://localhost:8787>. Product aliases such as `e.localhost:8787` redirect to
the corresponding local product page. A merge to `main` deploys; see
[Deployment](docs/deployment.md).

Local pages and builds work without email credentials. Marketing email requires
[configuration](docs/contact.md).

## Work on the site

```sh
npx prettier --write path/to/changed-file.astro
./x check
```

See [Development](docs/development.md) for local checks. `./x` defaults to `check`, and `./x help`
lists individual checks. The separate network audit is `npm audit --audit-level=high`.

Start with [Design](docs/design.md) for visual and editorial work, and the
[documentation index](docs/README.md) for other tasks. It links to the source map,
local checks, and deployment process. Agent-specific instructions
live in [AGENTS.md](AGENTS.md). Report vulnerabilities using [Security](SECURITY.md).

## License and contact

This repository is proprietary. See [LICENSE](LICENSE). Products have their own
licenses. Support: support@aro.computer. Licensing: legal@aro.computer.
