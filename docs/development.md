# Development

## Start

Use Node.js 22 or newer and the committed npm lockfile.

```sh
npm ci
npm run dev
```

`npm run dev` is Astro's dev server: Aro at <http://localhost:4321>, e under
<http://localhost:4321/e>, and Aero under <http://localhost:4321/aero>. Host
routing, redirects, security headers, and the API endpoints belong to the Worker
in `src/worker.ts`; check them against the built site:

```sh
npm run preview                              # build, then serve the Worker
node scripts/preview.mjs --port 8790         # serve an existing build
```

<http://localhost:8787> answers as aro.computer, <http://e.localhost:8787>
answers as e.aro.computer, and <http://aero.localhost:8787> answers as
aero.aro.computer. Explicit `Host` headers provide the same routing.

The pages, tests, and build need no email credentials. Unconfigured contact
submission returns 503. See [Contact and email](contact.md) for configuration.

## e's documentation

`/e/docs` is not written here. It is rendered from `docs/` in
[arocomputer/e](https://github.com/arocomputer/e), the same files GitHub shows and
the binary embeds for `e docs`. `npm run docs` (and the `prebuild`, `predev`,
and `pretypecheck` hooks) imports them into `src/generated/docs.json`; the
pages, the sidebar, the search entries, and `llms.txt` all read that index.

e's `start/getting-started.md` is the docs root: the import gives that guide
the `/e/docs` route, and `/e/docs/getting-started` is not a page. A tree
without it fails the import, since the site's first page would have nothing to
render.

A guide is plain Markdown, and the article renders what both readers expect:
lists, tables, block quotes, rules, and GitHub's alert syntax. `rehype-highlight`
colors fenced blocks at build time from the fence's language, the theme lives in
`docs.css` beside the article rules, and `pre.tsx` labels a block from its info
string.

```sh
npm run dev                                  # from main, over the network
E_DOCS_PATH=../e npm run dev                 # from a checkout you are editing
E_DOCS_REF=docs/my-branch npm run docs       # from an unmerged branch
```

The layout, the front matter contract, and the rules for links are documented
in e's own `docs/README.md`; changing them means changing
`scripts/e/docs/docs.mjs` in the same pull request. Adding or editing a guide needs
no change here — merge it in `e`, then run this repository's Deploy workflow
to publish it.

## Checks

| Command                        | Checks                                                              |
| ------------------------------ | ------------------------------------------------------------------- |
| `npm run format`               | Format source, scripts, and contributor docs with Prettier          |
| `npm run format:check`         | Check formatting without changing files                             |
| `npm run lint`                 | TypeScript, React hooks, and Astro lint rules                       |
| `npm run typecheck`            | `astro check` over pages, components, and modules                   |
| `npm test`                     | Contact validation, campaign safety, and terminal playback behavior |
| `npm run test:recording`       | Python recording sequence and published keystrokes                  |
| `npm run test:routes`          | Host routing, legacy redirects, and favicons on the built Worker    |
| `npm audit --audit-level=high` | Known high-severity dependency vulnerabilities                      |
| `npm run build`                | Static pages, the Worker bundle, and the Pagefind search index      |

Recording tests require Python 3. The route tests require `npm run preview` at
port 8787. For another port:

```sh
ROUTING_TEST_ORIGIN=http://localhost:8790 npm run test:routes
```

`npm run build` runs `astro build`, then `scripts/e/docs/index-docs.mjs`. It
needs no secrets; the Worker reads them at runtime.

Run focused tests while editing, then format, lint, typecheck, test, audit, and
build before a release. CI checks use the same commands. Formatting excludes
generated assets and recorded terminal cells.

## Browser review

Inspect changed pages at a desktop width and around 390px. Check keyboard focus,
reduced motion, wrapping, scroll position, and the last control on the page.
Report what was actually inspected.

| Area          | Verify                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aro layout    | Mark position across routes, footer links, prose underlines, writings, legal directory                                                                        |
| Aero layout   | Detached header, official marks, static product introduction, source link, footer, and 404                                                                    |
| e layout      | Mobile menu, installer tabs and copy, FAQ click/drag behavior, contact and legal links                                                                        |
| Terminal demo | Initial frame, individual typing, zoom, submission, streaming, play/pause, seeking, replay                                                                    |
| Public e docs | Docs root renders Getting started, desktop sidebar, mobile menu, Home, logo, Previous/Next, top anchors, code copy and color, lists, tables, section tracking |
| Docs search   | Click and shortcut entry, keyboard results, empty query, loading/error states, focus restoration                                                              |
| Contact       | Plain Aro form and e review flow; validation, unchecked opt-in, retained failed drafts, confirmed success                                                     |
| Host routing  | Lab root, e and Aero product roots, prefixed previews, docs, policy page, public assets, unknown product URLs                                                 |

Intercept contact responses for browser tests. Do not send real messages as a
side effect of UI verification. Pagefind assets are generated by a build, so
rebuild after changing public docs content.

## Generated files and troubleshooting

- `dist/` is the build (static assets and the Worker), `.astro/` Astro's
  generated types, and `.wrangler/` local Worker state. All are safe to delete;
  rebuild afterward.
- `public/e/pagefind/` is the generated search index. Do not commit it.
- Browser and iOS icons come from `scripts/aro/icons/generate.sh`, which needs Node.js
  and ImageMagick. The source artwork lives beside the script.
- The published terminal recording is committed data. Its source and export
  procedure are documented in [Terminal demo](terminal-demo.md).

## Product documentation and changelog

e's scrollbars use transparent tracks in both themes. The desktop docs sidebar
keeps wheel scrolling inside its own list and can receive keyboard focus for
arrow-key or Page Down scrolling. Check the last topic at shorter desktop heights.

Public guides come from `docs/` in the e repository. Edit and review them there;
this site imports their groups, routes, sidebar, sitemap, and `llms.txt` entries at
build time. Set `E_DOCS_PATH` to a local e checkout while editing both repositories,
or `E_DOCS_REF` to a branch or commit. The importer bounds and validates remote
archives, accepts only the documented metadata shape, and renders MDX without
JavaScript. Run a build to regenerate the search index.

The product changelog renders published stable release assets from e's GitHub
releases. `scripts/release/notes.py` in e exports reviewed Markdown into
`release.json`; `src/sites/e/data/releases.ts` validates the asset and uses GitHub's
publication date. The page renders per request from a release list the Worker
caches for five minutes, so new releases appear without a deployment.
The first release predates the asset and lives in `src/sites/e/data/first-release.json`.

Keep New features, Improvements, and Fixes in that order. Drafts, prereleases,
channel pointers, and Unreleased never appear. A failed refresh serves the last
good list for up to a day, then the first release alone.
Inline code and bold render through escaped React nodes, without raw HTML.

The hero documents the stable installations. curl and brew can install beta
beside production; dev uses npm or bun; npm and bun switch the version of one
package. Keep commands aligned with e's `contributing/releases.md`.

`installer.tsx` renders the hero's picker. Verify all four methods, arrow-key
selection, copied command text, and clipboard failure feedback when changing it.

Article sections render as h2 headings. Add `subsections` only for content that
belongs under that section; they render as h3 headings and indented links in both
page indexes. Keep unrelated topics as sections. Check the square track steps and
continuous active line when navigating into and out of a subsection. The line
tracks headings visible in the viewport; its endpoints animate along a fixed
square-step track, with animation disabled for reduced motion.

The page-index dot leads in the scroll direction: lower endpoint going down,
upper endpoint going up. Before the first scroll, the active line covers only the
first heading and the dot sits at its lower end. After scrolling, the line connects
at least two headings. Returning to the top highlights the first two headings with
the dot at the upper end; it does not reset the initial state. Link padding is
excluded from both ends. Check first load, returning to the top, both directions
through a subsection, and the final heading.

Every heading in the active page-index range uses the same bold weight. The link
at the dot carries `aria-current`; a connected earlier heading must not prevent
the final heading from being emphasized. Check this on each documentation page.

Code blocks copy from the icon beside a single-line command, or from the header
icon of a longer block; a longer block never copies from its text, so selecting it
stays a selection. A fence with no language is an example: no caption, no icon.
Copy takes the block's own text, so highlighting never changes what lands on the
clipboard, and preserves the original whitespace, including trailing newlines.

## Aro writings and contact

All Aro routes use the black reading design. Include individual policies,
`/products`, `/robots`, `/unsubscribe`, and a missing URL when checking the shared
layout. Verify that the robots transcript scrolls inside its column and that
unsubscribe GET requests only display a confirmation or status.

The homepage holds the mark and the two-line statement over the footer. Check
that the statement stays clear of the mark at short window heights, and that
the mark sits in the same place on the homepage, the writings index, an essay,
the legal directory, a policy, and a missing URL.
Footer and navigation links dim on hover without an underline, a writings row
dims only its title, and links inside a paragraph stay underlined. Products is
listed with `entry-list`, not the document layout, so its rows stay block-level. Check both, and the native arrow cursor, at desktop
and mobile widths. Other controls retain their focus indicators.

`src/sites/aro/content/posts.ts` supplies the writing index, article pages,
publication metadata, and sitemap entries. Update `public/aro/llms.txt` when adding
or replacing a published essay. Retired public URLs should redirect to the index.

The Aro contact page is a standard form with no chat, modal, sound, or send
animation. Verify name, email, optional subject, message, unchecked subscription
consent, and the email alternative. Mock responses to exercise successful sends,
rejections with a fresh timing token, timeouts, and duplicate submissions. Never
send a real message as a review side effect.
