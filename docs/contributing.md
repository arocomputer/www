# Contributing

Use this guide for routine site changes. Run commands from the repository root;
complete [setup](../README.md#develop) first. [Design](design.md) owns visual and
editorial decisions, [Assets](assets.md) owns artwork preparation, and
[Operations](operations.md) owns hosts, runtime configuration, and releases.

## Add or revise a product

1. Verify the product's capabilities and availability in its own repository.
   Write a short description of what someone can do with it. Keep development
   and source-only availability qualifiers; avoid unsupported performance claims.
2. Prepare `src/assets/<id>/gallery.webp` using [Assets](assets.md).
   Keep the approved composition, transparent background, and lossless master.
3. Edit `src/content/products.ts`. Each entry needs a stable lowercase `id`, public
   `name`, short `category`, working `href`, imported `artwork`, and `description`.
   Array order is browsing order. Preserve existing IDs because `/products#id`
   links use them; follow the ordering rationale in [Design](design.md#pages).
4. Link to a repository or existing website when there is no local product page.
   The gallery already handles external links. Adding an entry does not create a
   page, redirect, or subdomain. For a local destination, follow the page workflow below.
5. Build and check `/products`, `/products#<id>`, and `/llms.txt`. The gallery,
   page description, and machine-readable catalog must all reflect the entry.
   Check the full caption and VIEW link at desktop, 390px, and short landscape
   sizes; browse by keyboard and verify that dragging does not open a product.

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

Create the route in `src/pages` and use `BaseLayout` for metadata, the page surface,
shared header, and loading behavior. Give it a useful title, description, and one
`main` landmark with `id="main"` and `tabindex="-1"` for the skip link. Follow
[the interface workflow](#change-an-interface)
for components and artwork. New product pages use `robots="noindex"` until indexing
is approved; that setting does not make a page private or prevent direct access.

For an indexable static page, add its canonical path to `src/pages/sitemap.xml.ts`;
the sitemap does not discover arbitrary routes. Do not invent modification dates.
Update navigation or `/llms.txt` when the page belongs in those discovery surfaces.
When moving a public route, preserve old links through `src/worker.ts` and, for
retired policy routes, `src/lib/redirects.ts`. A subdomain also needs a host mapping
and `wrangler.jsonc` binding. Add focused routing coverage and verify the built
Worker as described in [Operations](operations.md#local-preview-and-route-checks).

## Change an interface

Start from an existing page with the same behavior and follow [Design](design.md),
including its [content rules](design.md#content-and-interface-restraint). Use
`BaseLayout` rather than copying document metadata or loading scripts. Add styles
to the owning component or page stylesheet; edit shared styles only when every
consumer should receive the change.

`BaseLayout` owns document metadata, browser surfaces, and loading. `ProductFrame`
owns product cover geometry; its cover position and background preserve each
product’s artwork. `EditableNote` owns native editing behavior and shared prose
styles, with product-specific content and code styling left in the page component.
`ProductResources` keeps repository links outside the editing surface.

Reuse these components for the same behavior. Extract another component when
existing pages repeat a meaningful contract; keep unique artwork and editorial
content local. Naming conventions are in [AGENTS.md](../AGENTS.md).

For a local product page, compose `ProductFrame`, `EditableNote`, and
`ProductResources` as in `Diffuse.astro`. Keep resource links
outside the editable note. Add its cover to the product asset directory and
register the destination in `src/lib/productImages.ts`. Local product navigation
also uses explicit route lists in `Header.astro` and `PageTransitions.astro`;
update those lists and check VIEW/BACK for the new destination. A catalog entry
alone does not register that navigation.

When changing image geometry, update CSS and shared responsive `widths`/`sizes`
together using [Assets](assets.md#format-and-loading-choices). Before changing
loading or transitions, read `ArtworkReady.astro`, `PageTransitions.astro`, and
`tests/navigation`. Preserve native links and failure recovery.

Before finishing, review each new visible sentence and element: does it add
product information, support a decision, prevent a mistake, report a state, or
serve a deliberate visual purpose? Remove repeated labels, filler subtitles,
and speculative capability claims. Preserve useful limitations, accessible names,
and actionable error recovery. Then run the [affected checks](#check-changes).

## Change homepage languages

`src/content/languages.ts` owns homepage copy, navigation labels, and the published
locale list. To revise the company story, update every published translation and
obtain native-speaker editorial review. Product pages, essays, and legal text stay
English; translated homepage links identify that destination language.

To add a locale, supply the complete field set, including `direction` and `og`.
`locales`, homepage routes, and language alternatives derive from that object.
Add script-specific styles to `src/styles/languages.css` when needed. Preserve
natural shaping, wrapping, and usable right-to-left navigation; do not clip text
to preserve a fixed height.

Verify the direct locale URL, its self-canonical, reciprocal `hreflang` links, and
sitemap alternatives. Only actual translations are alternatives; `/` is x-default.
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

The focused browser suite checks refresh readiness, mobile footer fit, menu
collision handling, product-note editing and undo, and gallery VIEW/BACK. It uses a temporary isolated session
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
