# Contributing

Use this guide for routine site changes. Run commands from the repository root;
complete [setup](../README.md#develop) first. [Design](design.md) describes the visual direction, [Assets](assets.md) covers
fonts and images, and
[Operations](operations.md) owns hosts, runtime configuration, and releases.

## Add or revise a product

1. List only software people can find on Aro's GitHub. Verify its capabilities
   and availability in its own repository.
   Write a short description of what someone can do with it. Keep development
   and source-only availability qualifiers; avoid unsupported performance claims.
2. Edit `src/content/products.ts`. Each entry needs a stable lowercase `id`, public
   `name`, short `category`, working `href`, `source` repository URL, a 16×16
   outline `icon` path, and `description`. Array order is reading order. Keep
   existing IDs: `/products#id` links use them. The homepage names only Ask.
3. Link to a repository or existing website when there is no local product page.
   Adding an entry does not create a page, redirect, or subdomain. For a local
   page, see [Change an interface](#change-an-interface).
4. Check `/products`, `/products#<id>`, and `/llms.txt` after building; the
   listing and machine-readable catalog should both reflect the entry.

## Publish or revise writing

Create `src/content/writings/<slug>.mdx` with this frontmatter, replacing the
example values with the actual title, summary, category, and publication date:

```yaml
---
title: A clear article title
description: A short summary of the article's specific subject.
category: Engineering
published: 2026-10-21
---
```

Write the article below the frontmatter. The route supplies its title and date,
so start body sections at `##`. Import static figures from
`src/components/diagrams` directly into MDX. Keep an existing slug and `published`
date stable; set optional `updated` to the date of a substantive revision.

Every matching MDX file is published by the collection; there is no draft flag
or future-date scheduling filter. Keep unfinished articles out of that directory
on the release branch. After building, check `/writings/<slug>`, `/writings`,
`/rss.xml`, `/sitemap.xml`, and `/llms.txt` for the correct URL, summary, and dates.
The collection drives those outputs; do not add a parallel article list.

## Add a page or change a public route

Create the route in `src/pages`, wrap it in `BaseLayout` for metadata and theme,
and put the content inside `Page` for the header, `main`, and marks. Give it a
useful title and description. Follow
[the interface workflow](#change-an-interface) for layout. New product pages use `robots="noindex"` until indexing
is approved; that setting does not make a page private or prevent direct access.

For an indexable static page, add its canonical path to `src/pages/sitemap.xml.ts`;
the sitemap does not discover arbitrary routes. Do not invent modification dates.
Update navigation or `/llms.txt` when the page belongs in those discovery surfaces.
When moving a public route, preserve old links through `src/worker.ts` and, for
retired policy routes, `src/lib/redirects.ts`. A subdomain also needs a host mapping
and `wrangler.jsonc` binding. Add focused routing coverage and verify the built
Worker as described in [Operations](operations.md#local-preview-and-route-checks).

## Change an interface

Start from an existing page with similar behavior and use [Design](design.md)
for direction. Pages start from `Page` and the shared parts in `page.css`
(`.page-title`, `.intro`, `.rows`, `.prose`), then add their own layout in the
page's `<style>`. Pages are meant to differ; change `page.css` only when several
pages should get the change.

For a local product page, follow `src/pages/ask.astro`: `ProductPage` takes the
catalog `id` and wraps the page's prose, which lives in its own component such as
`Ask.astro`. Product pages stay `noindex` until we decide otherwise.

Before finishing, look at the page in a browser in both themes, at desktop and
phone sizes. Read the new copy once more with [Words on the page](design.md#words-on-the-page)
in mind, then run the [affected checks](#check-changes).

## Change homepage and manifesto languages

`src/content/languages.ts` owns the homepage headline, the manifesto paragraphs,
link labels, and the published locale list. `headlineLink` names the word in each
headline that links to the manifesto, and must appear in that headline verbatim;
the build fails otherwise. When revising the copy, update every published
translation and ask a native speaker to read it. Product pages, essays, and legal
text stay English; translated homepages mark the Writing and Privacy links EN.

To add a locale, supply the complete field set, including `direction` and `og`.
`locales`, homepage and manifesto routes, and language alternatives derive from
that object.
Add script-specific styles to `src/styles/languages.css` when needed. Preserve
natural shaping, wrapping, and usable right-to-left navigation; do not clip text
to preserve a fixed height.

Verify the direct locale URL and its manifesto page. For the homepage, also check
the self-canonical, reciprocal `hreflang` links, and sitemap alternatives. Only actual translations are alternatives; `/` is x-default.
The Worker selects a supported homepage from `Accept-Language` on GET/HEAD `/`;
regional variants and priority weights apply, with English as the fallback.
Direct locale URLs and `/?lang=en` bypass detection. Add a routing test for the
new language and confirm detection returns `Vary: Accept-Language` and
`Cache-Control: private, no-store`. There is no cookie, IP lookup, language picker,
or runtime translation service to configure.

## Maintain discovery and metadata

Pass only the page name to `BaseLayout`'s `title` prop, such as `title="Privacy"`
or `title="Ask"`. The layout appends ` - Aro` for every named page; do not include
the brand or separator in route files. Article pages pass the article's title.
Home and its translations omit the prop and use `Aro`. Verify the browser tab or
rendered `<title>` after building; visible headings and article social headlines
remain separate from this document-title convention.

Edit the owning source rather than maintaining parallel lists:

| Output                   | Source and expected result                                                                                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page metadata            | `BaseLayout` emits a production canonical, link preview, RSS discovery, and linked JSON-LD. `robots="noindex"` omits JSON-LD; keep those pages out of the static sitemap list too. |
| `/llms.txt`              | Product entries and published MDX supply the catalog and articles. Update its hand-written navigation when adding a new discovery surface.                                         |
| `/rss.xml`               | Published MDX supplies summaries, dates, and permanent article URLs.                                                                                                               |
| `/sitemap.xml`           | Published locales and MDX are derived; indexable static pages are listed explicitly in `src/pages/sitemap.xml.ts`.                                                                 |
| `/robots.txt`, `/robots` | `public/robots.txt` owns crawl policy; the HTML page presents that same policy. Keep all locales discoverable without invented language directives.                                |

Build, then inspect the affected outputs for correct URLs and maintained dates.
Use [Operations](operations.md#crawler-access) to investigate deployed crawler
failures; repository metadata does not establish Cloudflare's live access policy.

## Check changes

```sh
npx prettier --write path/to/changed-file.astro
./x check
npm audit --audit-level=high
```

`./x check` runs formatting, workflow validation, infrastructure tests, lint,
Astro type checks, behavior tests, build, and built-Worker routing tests. `./x help`
lists individual stages. Checks never format source or install dependencies.

For rendered UI regressions, install the `agent-browser` CLI and its Chromium
browser separately, start `npm run preview`, then run:

```sh
npm run test:browser
# Optional different preview origin:
BROWSER_TEST_ORIGIN=http://localhost:8791 npm run test:browser
```

`npx agent-browser install` downloads its Chrome. To reuse a Chromium you already
have, such as Playwright's, set `AGENT_BROWSER_EXECUTABLE_PATH` to its binary.

The focused browser suite checks that every page fits a 320px screen, that the
theme switch persists across pages, and the font
specimen's editing, fitting, and download. It uses a temporary isolated session
and closes it when done. Only sandbox-restricted hosts need
`AGENT_BROWSER_ARGS=--no-sandbox`. Browser checks are separate from `./x check`;
they require the installed browser. Inspect affected pages at desktop, 390px,
and short landscape sizes, with keyboard and reduced motion. Chromium cannot
certify Safari Reader or Safari's browser chrome: verify those on a real device.
Historical screenshots and performance measurements belong in PRs, not source docs.

Match verification to the change, and report actual results:

| Change                              | Expected verification                                                                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Documentation only                  | Format edited Markdown; check local links, commands, and claims against their implementation. No application tests are needed for wording alone.             |
| Copy, catalog, or artwork           | Format edited files, run lint/typecheck/build, and inspect affected output and responsive layouts. Do not add tests that only pin wording.                   |
| Interaction or loading behavior     | Run focused behavior tests and browser checks, including keyboard, reduced motion, refresh, and Back/Forward. Add a test only for behavior worth protecting. |
| Routes, hosts, or runtime endpoints | Build and run Worker routing tests; check response status, headers, and destination, not just rendered HTML.                                                 |
| Workflows or repository maintenance | Run `./x workflows` and `./x infra`; preserve required check names and trusted-code boundaries.                                                              |

Before a release, follow [Operations](operations.md#deployment-and-redirects)
regardless of the smaller checks used during editing. A useful handoff states what changed, what passed, and what
still needs a real-device or deployed-service check. Do not describe a build as
proof of browser behavior or local configuration as proof of production settings.
