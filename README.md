# Aro websites

The `@arocomputer/aro` package deploys one Cloudflare Worker for
[aro.computer](https://aro.computer) and
[e.aro.computer](https://e.aro.computer). Each site owns its pages, layout, and
visual identity. Email subscriptions are shared.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

- Aro: <http://localhost:4321>
- e: <http://localhost:4321/e>

`npm run preview` builds and serves the Worker itself at
<http://localhost:8787> and <http://e.localhost:8787>. A merge to `main` deploys; see
[Deployment](docs/deployment.md).

Local pages and builds work without email credentials. Marketing email requires
[configuration](docs/contact.md).

## Work on the site

```sh
npm run format
./x check
```

Prepare pinned workflow tools and an e documentation checkout before checking; see
[Development](docs/development.md#checks). `./x` defaults to `check`, and `./x help`
lists individual checks. Dependency installation and network audit are separate.

Start with the [documentation index](docs/README.md). It links to the source map,
local checks, and deployment process. Agent-specific instructions
live in [AGENTS.md](AGENTS.md). Report vulnerabilities using [Security](SECURITY.md).

## License and contact

This repository is proprietary. See [LICENSE](LICENSE). Products have their own
licenses. Support: support@aro.computer. Licensing: legal@aro.computer.
