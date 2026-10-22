# Working on Aro

Start with [README](README.md) for setup and the code map. Read only the guides
needed for the task, then check their claims against the implementation.

## Task guides

- Content, pages, or translations: [Contributing](docs/contributing.md).
- Visuals or UI copy: [Design](docs/design.md), especially [content restraint](docs/design.md#content-and-interface-restraint).
- Artwork or image delivery: [Assets](docs/assets.md).
- Hosts, email, releases, or CI: [Operations](docs/operations.md).
- Privacy wording or data-practice claims: [Privacy](docs/privacy.md).

## Working rules

- Preserve unrelated changes and unpublished drafts. Never expose secrets.
- Keep changes simple. Reuse existing Astro components and CSS; add dependencies
  only for a concrete need. Preserve public routes, legal qualifiers, and consent.
- Apply Design's content rules before adding subtitles, hints, badges, or extra UI.
  Review the result; a generic instruction to "avoid slop" is not a quality check.
- Name files for their purpose: lowercase for simple names, camelCase for several
  words, and PascalCase for Astro components. Keep meaningful suffixes and required
  ecosystem filenames; writing slugs may use hyphens.
- Comment components, modules, and helpers with their purpose and contract, without
  narrating their implementation. Update affected comments and docs with the change.
- Give each fact or procedure one owning guide and link to it elsewhere. Procedures
  need steps, expected results, and verification; reference describes contracts,
  and design explanations give the reasoning. Do not make every document a checklist.
- Run [checks appropriate to the change](docs/contributing.md#check-changes).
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
