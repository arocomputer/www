<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="app/assets/readme/light.svg">
    <img src="app/assets/readme/dark.svg" alt="Aro. Software for all your creations.">
  </picture>
</p>

# Aro

[Aro](https://aro.computer) builds software for all your creations: tools for
people who work alongside coding agents. This repository is aro.computer, the
website and its API, served together by one Cloudflare Worker.

## Get going

You need Node.js 22.23.4 or newer, Bun 1.5, and Python 3. Nothing needs secrets
to build or run locally.

```sh
./x setup          # dependencies, the pre-commit hook and the pinned CI tools, once
bun run dev        # the site at localhost:3000, reloading as you edit
bun run preview    # the real Worker, site and API, at localhost:8787
./x check          # everything CI runs; ./x help lists the stages
```

## What's where

Pages keep their own pieces with them; only what's shared lives at the root.

| Path             | What's there                                                     |
| ---------------- | ---------------------------------------------------------------- |
| `app/`           | The pages. Each folder holds its page and whatever only it uses. |
| `app/assets/`    | Shared images and brand: the block logo, the icons, the palette. |
| `components/`    | What every page shares, one component per file.                  |
| `utils/`         | Small shared facts and helpers.                                  |
| `api/`           | Host routing, the API, the code reader and email.                |
| `worker.ts`      | The Worker: sends each request to the site or the API.           |
| `tests/`         | The API, email, drawings and pages; `browser/` opens the site.   |
| `scripts/`       | Syncing products' docs, building Aro Font, and CI's tooling.     |
| `.agents/skills` | Skills every coding agent can run.                               |

## Working here

[AGENTS.md](AGENTS.md) is how to work here, for people and coding agents alike. [CONTRIBUTING.md](CONTRIBUTING.md) covers setup, pull requests and issues.
How each part works is in the comment at the top of its file.

Merging a reviewed pull request into `main` is what ships; nobody deploys from
their own machine. The one exception to review is product docs: `sync`
publishes them as each product's repository has them, once CI passes.

## License

Proprietary (see [LICENSE](LICENSE)); each product has its own license.
Questions go to support@aro.computer, and security problems privately, as
[SECURITY.md](SECURITY.md) describes.
