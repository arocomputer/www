# Intuitum websites

One Next.js application serves [intuitum.sh](https://intuitum.sh) and
[e.intuitum.sh](https://e.intuitum.sh). Each site owns its pages, layout, and
visual identity. Contact delivery and email subscriptions are shared.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

- Intuitum: <http://localhost:3000>
- e preview: <http://localhost:3000/e>
- e with subdomain routing: <http://e.localhost:3000>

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
licenses. Support: support@intuitum.sh. Licensing: legal@intuitum.sh.
