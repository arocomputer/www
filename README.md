# Aro

This is everything behind [aro.computer](https://aro.computer): the website and
Aro's API, running together on one Cloudflare Worker.

The site is a small Next.js app: one quiet column, a block logo that tilts toward
your cursor, and a small wooden plane being built on a workbench. The API lives at
`api.aro.computer` and handles the Diffuse GitHub App and one-click unsubscribe.

## Get going

You'll need Node.js 22.23.4 or newer, npm, and Python 3. Nothing needs secrets to
build or run locally.

```sh
./x setup          # install dependencies and the pinned CI tools (once)
npm run dev        # the site at localhost:3000, reloading as you edit
```

When you want to see it exactly how production runs it, website and API both:

```sh
npm run preview    # builds, then serves the real Worker at localhost:8787
```

## Check your work

```sh
./x check
```

That runs everything CI runs: formatting, workflow policy, the CI tooling's own
tests, lint, types, the API and email tests, a full production build, and the
Worker routing tests. `./x help` lists each stage if you only need one. It never
rewrites your files or installs anything. The dependency audit is separate:
`npm audit --audit-level=high`.

## What's where

The layout borrows from [ray.so](https://github.com/raycast/ray-so): pages keep
their own pieces with them, and only shared code lives at the root.

| Path             | What's there                                                       |
| ---------------- | ------------------------------------------------------------------ |
| `app/`           | The pages. Each folder holds its page and whatever only it uses.   |
| `app/assets`     | Brand files: the block logo and the colour palette.                |
| `components`     | The design system, one component per file.                         |
| `utils`          | Small shared facts and helpers.                                    |
| `api`            | Host routing, the API, the Diffuse hub, and email.                 |
| `worker.ts`      | The Worker itself: sends each request to the site or the API.      |
| `tests`          | API, email, Worker routing, and drawing engine tests.              |
| `docs`           | The guides below.                                                  |
| `scripts/ci`     | CI's own tooling, kept apart from the code it checks.              |
| `.agents/skills` | Skills every coding agent can run ([AGENTS.md](AGENTS.md#skills)). |

## Guides

- [The stack](docs/stack.md): how a request reaches the API or a page, and
  where everything lives. Each page and component explains itself in the
  comment at the top of its file.
- [Operations](docs/operations.md): hosts, the API, email, deploying, and CI.
- [AGENTS.md](AGENTS.md): how to work in this repo, for people and coding agents
  alike. `CLAUDE.md` points to the same file.

## Shipping

Nobody deploys from their own machine. Merging a reviewed pull request into
`main` is what ships: GitHub Actions builds it and publishes the Worker. The
details are in [Operations](docs/operations.md#changes-and-release-authority).

## The fine print

This repository is proprietary (see [LICENSE](LICENSE)); each product has its own
license. Questions go to support@aro.computer. Found a security problem? Please
report it privately, as [SECURITY.md](SECURITY.md) describes.
