# Working on Aro

Start with [README](README.md) for setup and the code map. Read only the guides
needed for the task, then check their claims against the implementation.

## Task guides

- Hosts, the API, email, releases, or CI: [Operations](docs/operations.md).
- The website is being started over; there is no site code or design guide yet.

## Working rules

- Preserve unrelated changes and unpublished drafts. Never expose secrets.
- Keep changes simple; add dependencies when they bring something real. Preserve
  the API contract, legal qualifiers, and consent.
- Design work is open to new ideas. Look at the rendered result in a browser and
  judge it by eye; say specific things in UI copy rather than filler.
- Name files for their purpose: lowercase for simple names, camelCase for several
  words, and PascalCase for components. Keep meaningful suffixes and required
  ecosystem filenames; writing slugs may use hyphens.
- Document public contracts and non-obvious constraints or reasons. Omit comments
  that restate clear code. Update affected comments and docs with the change.
- Give each fact or procedure one owning guide and link to it elsewhere. Write docs
  for a reader who wants to get something done: steps where order matters, reasons
  where a choice isn't obvious, and plain prose otherwise.
- Run `./x check`, or the stages that fit the change (`./x help`).
  Add focused tests for meaningful behavior, not wording or framework behavior.
  Never weaken an assertion to make a regression pass. Report actual checks and limits.

## Delivery

- Before the first push, name the branch `<type>/<slug>`, using a conventional type
  and two or three descriptive lowercase words, such as `feat/product-catalog`.
  Never push `main`, a bare SHA, or a vague generated branch.
- Open PRs only when requested. Do not merge or send mail without authorization.
- Never deploy directly to Cloudflare. Publishing belongs to GitHub Actions after
  an authorized PR merge to `main`; follow [release authority](docs/operations.md#changes-and-release-authority).
- For infrastructure work, preserve the [required checks and trusted-code boundaries](docs/operations.md#repository-protections)
  and run `./x workflows` and `./x infra`.
