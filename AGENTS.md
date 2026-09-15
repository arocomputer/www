# Working on Intuitum

This repository serves Intuitum and e from one Next.js application. Start with
[README.md](README.md) and the [documentation index](docs/README.md). Read only
the guides relevant to the task, then check the implementation.

## Working rules

- Preserve unrelated changes and unpublished drafts. Never expose secrets.
- Keep changes simple. Components belong to their site; shared contact and email
  behavior belongs in `src/lib`. See [Architecture](docs/architecture.md).
- Preserve public routes, contact protections, legal qualifiers, and consent.
  See [Contact and email](docs/contact.md) before touching delivery or subscriptions.
- Use existing Next.js components and CSS. Add dependencies only for a concrete need.
- Name source files after their purpose. Use lowercase kebab-case, PascalCase
  components, and Python snake_case. Keep framework filenames unchanged.
- Comment components, modules, and helpers with their purpose and contract.
  Remove obsolete history and update documentation when a path or behavior changes.
- Run focused tests for behavior changes. Do not add tests for wording or framework
  behavior. Do not weaken assertions to make a regression pass.
- Format touched code. Run lint, typecheck, tests, and build before a release.
  See [Development](docs/development.md) for commands and browser checks.
- Inspect interface changes at desktop and mobile widths, including keyboard and
  reduced motion. Report actual checks and limitations.

## Branches and pull requests

- Before the first push, name the branch `<type>/<slug>`. Use the PR title's
  conventional type or scope plus two or three lowercase words, for example
  `bench/real-launches` or `fix/tool-tree-compaction`. Never push `main`, a bare
  SHA, or a vague generated name.
- Never open a PR unless the developer explicitly asks you to.

## Releases

Follow [Deployment](docs/deployment.md). Do not merge, publish, send mail, or
deploy without authorization. A merge to `main` deploys production through
Vercel's Git integration.

Keep the required check names `Vercel`, `Lint & typecheck`, and `Secret scan`.
Do not create a Vercel project with the CLI or change the Next.js Framework Preset.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
