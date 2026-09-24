# Aro website

The `@arocomputer/aro` package deploys the Cloudflare Worker for
[aro.computer](https://aro.computer). The ulo product website has moved to
`crates/www/` in [arocomputer/ulo](https://github.com/arocomputer/ulo).
This Worker retains shared contact delivery and email subscriptions, and
redirects the former product host and `/e` bookmarks to `https://ulo.sh`.

Deploy this cutover only after ulo's website and renamed installer are live.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

- Aro: <http://localhost:4321>

`npm run preview` builds and serves the Worker itself at
<http://localhost:8787>. A merge to `main` deploys; see
[Deployment](docs/deployment.md).

Local pages and builds work without email credentials. Contact delivery requires
[configuration](docs/contact.md).

## Work on the site

```sh
npm run format
npm run lint
npm run typecheck
npm test
npm run build
```

Start with the [documentation index](docs/README.md). It links to the source map,
local checks, and deployment process. Agent-specific instructions
live in [AGENTS.md](AGENTS.md).

## License and contact

This repository is proprietary. See [LICENSE](LICENSE). Products have their own
licenses. Support: support@aro.computer. Licensing: legal@aro.computer.
