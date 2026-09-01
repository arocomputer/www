INTUITUM █
PROJECT: WEBSITE

```text
SITE:   https://intuitum.sh
STATUS: LIVE
STACK:  NEXT.JS / REACT / TYPESCRIPT / TAILWIND CSS
```

Overview:

Intuitum is an applied research lab building [Diffuse](https://diffuse.website),
[Runframe](https://runframe.app), and 𝑒. This repository contains the public site,
blog, contact flow, and legal pages.

Development:

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

Checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Reference:

- [Design system](./design.md)
- [Development notes](./docs/DEVELOPMENT.md)
- [Branch and deployment workflow](./WORKFLOW.md)

Changes land through pull requests to `main`. A merged pull request deploys
[intuitum.sh](https://intuitum.sh).
