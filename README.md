# Aro websites

One Astro project, deployed as one Cloudflare Worker, serves
[aro.computer](https://aro.computer), [e.aro.computer](https://e.aro.computer),
and [aero.aro.computer](https://aero.aro.computer). Each site owns its pages,
layout, and visual identity. Contact delivery and email subscriptions are
shared.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

- Aro: <http://localhost:4321>
- e: <http://localhost:4321/e>
- Aero: <http://localhost:4321/aero>

`npm run preview` builds and serves the Worker itself, with e's host routing at
<http://e.localhost:8787> and Aero at <http://aero.localhost:8787>. A merge to `main` deploys; see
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
