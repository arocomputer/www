# Working on Aro

This repository serves Aro and product subdomain redirects from one Astro project deployed as a
Cloudflare Worker (`src/worker.ts`). Start with
[README.md](README.md). Read only
the guides relevant to the task, then check the implementation.

## Working rules

- Preserve unrelated changes and unpublished drafts. Never expose secrets.
- Read [Design](docs/design.md) before visual or UI changes; preserve its page
  identities and editorial rules.
- Keep changes simple. Use the single-site structure in README; server email behavior
  belongs in `src/server/email`.
- Preserve public routes, legal qualifiers, and consent. See
  [Operations](docs/operations.md) before touching email or subscriptions.
- Use existing Astro components and CSS. Add dependencies only for a concrete need.
- Name source files after their purpose. Use short lowercase names, camelCase
  when several words are needed, and PascalCase Astro components. Keep meaningful
  suffixes such as `.test.mjs` and `.license.txt`. Writing slugs may use hyphens;
  retain required ecosystem names such as `package-lock.json` and `.well-known`.
- Comment components, modules, and helpers with their purpose and contract.
  Remove obsolete history and update documentation when a path or behavior changes.
- Run focused tests for behavior changes. Do not add tests for wording or framework
  behavior. Do not weaken assertions to make a regression pass.
- Format touched code. Run lint, typecheck, tests, and build before a release.
  See [README](README.md) for commands and browser checks.
- Inspect interface changes at desktop and mobile widths, including keyboard and
  reduced motion. Report actual checks and limitations.

## Branches and pull requests

- Before the first push, name the branch `<type>/<slug>`. Use the PR title's
  conventional type or scope plus two or three lowercase words, for example
  `bench/real-launches` or `fix/tool-tree-compaction`. Never push `main`, a bare
  SHA, or a vague generated name.
- Never open a PR unless the developer explicitly asks you to.

## Releases

Follow [Operations](docs/operations.md). Never deploy directly to Cloudflare from
an agent, local machine, or ad hoc release directory. Do not run `wrangler deploy`,
`npm run deploy`, or another direct publishing command. Production deployment
belongs exclusively to GitHub Actions in `.github/workflows/deploy.yml` after
an authorized PR merge to `main`. Run checks and merge through the PR workflow;
let Actions publish the merged commit. Do not merge or send mail without authorization.

Keep the required check names `Build and test` and `Scan for secrets`. Worker
secrets are set with `wrangler secret put`, never committed or passed to the build.

## Infrastructure changes

Run `npm run workflows` and `npm run test:infra` for workflow or repository
maintenance changes. The required `Build and test` gate validates the selection
contract; selected work must succeed and only explicitly unselected work may
skip. Keep CI and deployment's site validation aligned.

Privileged reporting runs trusted default-branch code only. Never check out a
triggering PR/run revision or consume its artifacts with the reporter token.
Preserve accurate authorship, service identities, signatures, and agent attribution.
A named contributor remains responsible for reviewing and maintaining the result.
