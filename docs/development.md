# Development

## Start

Use Node.js 22 or newer and the committed npm lockfile.

```sh
./x setup
npm run dev
```

`npm run dev` is Astro's dev server: Aro at <http://localhost:4321> and e at
<http://localhost:4321/e>, its internal path, so one host serves both. e links
by public path (`/docs`), so in development a request sent from an e page
redirects into `/e`. Host routing, redirects, security headers, and API
endpoints belong to the Worker in `src/worker.ts`; check them against the built
site. Dev startup imports e's docs. Without `E_DOCS_PATH`, it downloads the
source from GitHub; use a local e
checkout to avoid that network dependency. Port 4321 is the configured default;
check the startup output for the actual bound port when other worktrees are
running. Choose a port explicitly when needed, e.g.
`npm run dev -- --port 4323`. `npx astro dev status` reports this checkout's server;
`npx astro dev stop` stops it without touching other checkouts.

```sh
npm run preview                              # build, then serve the Worker
node scripts/preview.mjs --port 8790         # serve an existing build
```

The preview behaves like production: <http://e.localhost:8787> serves e, and
<http://localhost:8787/e> redirects there the way `aro.computer/e` redirects to
`e.aro.computer`.

The pages, tests, and build need no email credentials. See
[Contact and email](contact.md) for configuration.

## e's documentation

e's `/docs` is not written here. It is rendered from `docs/` in
[arocomputer/e](https://github.com/arocomputer/e), the same files GitHub shows and
the binary embeds for `e docs`. `npm run docs` (and the `prebuild`, `predev`,
and `pretypecheck` hooks) imports them into `src/generated/docs.json`; the
pages, the sidebar, the search entries, and `llms.txt` all read that index.

e's `start/getting-started.md` is the docs root: the import gives that guide
the `/docs` route, and `/docs/getting-started` is not a page. A tree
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
no change here — merge it in `e`; the twice-hourly Deploy workflow publishes
changed guides, or a maintainer can dispatch it sooner.

## Checks

`./x` defaults to `./x check`, the complete local validation entrypoint. It checks
formatting without rewriting source, workflow policy, infrastructure tests, lint,
types, behavior tests, default-branch documentation links, the build, and Worker
routes. Generated type/build files are expected; maintained source is not rewritten.
`./x help` lists individual checks used by CI's existing jobs.

`./x setup` installs dependencies and checksum-pinned workflow tools once per
checkout. Workflow validation fails if those tools are missing rather than
downloading them during a check. Set `E_DOCS_PATH` to an existing e checkout to
avoid network fetching and use that local source. Set `E_DOCS_REF` to its exact
commit for source links, as CI and deployment do. Use a main checkout for a
release.

```sh
E_DOCS_PATH=/path/to/e E_DOCS_REF="$(git -C /path/to/e rev-parse HEAD)" ./x check
npm audit --audit-level=high                 # separate network audit
```

For local development against a checkout, prefix the command with
`E_DOCS_PATH=/path/to/e`. For Aro-only work, the remote docs fallback is
sufficient. Use `npm run format:check` for a repository-wide formatting check;
format only touched files with Prettier instead of rewriting the whole tree.

| Command                        | Checks                                                             |
| ------------------------------ | ------------------------------------------------------------------ |
| `npm run format`               | Rewrite formatting across the entire repository                    |
| `npm run format:check`         | Check formatting without changing files                            |
| `npm run lint`                 | TypeScript, React hooks, and Astro lint rules                      |
| `npm run typecheck`            | `astro check` over pages, components, and modules                  |
| `npm run workflows`            | Checksum-pinned action syntax and workflow security                |
| `npm run test:infra`           | CI selection/gates, deployment decisions, failure reporting, tools |
| `npm test`                     | Contact validation, campaign safety, install route, releases, docs |
| `npm run test:routes`          | Host routing, legacy redirects, and favicons on the built Worker   |
| `npm audit --audit-level=high` | Known high-severity dependency vulnerabilities                     |
| `npm run build`                | Static pages, the Worker bundle, and the Pagefind search index     |

Recording tests require Python 3. The route tests require `npm run preview` at
port 8787. For another port:

```sh
ROUTING_TEST_ORIGIN=http://localhost:8790 npm run test:routes
```

`npm run build` runs `astro build`, then `scripts/e/docs/index-docs.mjs`. It
needs no secrets; the Worker reads them at runtime.

Run focused tests while editing, then format, run `./x check`, and run the separate
network audit before a release. CI validation routes through the same entrypoint. Formatting excludes
generated assets.

## Browser review

Inspect changed pages at a desktop width and around 390px. Check keyboard focus,
reduced motion, wrapping, scroll position, and the last control on the page.
Report what was actually inspected.

| Area          | Verify                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aro layout    | Shared landing positions, home-only footer, link/entrance animation, prose underlines, Privacy link                                                           |
| e layout      | Mobile menu (Escape, scroll lock, focus), FAQ slide and click/drag behavior, page fade-in, Privacy page, the 404 page                                         |
| Public e docs | Docs root renders Getting started, desktop sidebar, mobile menu, Home, logo, Previous/Next, top anchors, code copy and color, lists, tables, section tracking |
| Docs search   | Click and shortcut entry, keyboard results, empty query, loading/error states, focus restoration                                                              |
| Host routing  | Aro and e hosts, the `aro.computer/e` redirect, docs, policy pages, public assets, and unknown URLs                                                           |

Pagefind assets are generated by a build, so
rebuild after changing public docs content.

## Generated files and troubleshooting

- `dist/` is the build (static assets and the Worker), `.astro/` Astro's
  generated types, and `.wrangler/` local Worker state. All are safe to delete;
  rebuild afterward.
- `public/e/pagefind/` is the generated search index. Do not commit it.
- Browser and iOS icons come from `scripts/aro/icons/generate.sh`, which needs Node.js
  and ImageMagick. The source artwork lives beside the script.

## Product documentation and changelog

e's scrollbars use transparent tracks. The desktop docs sidebar
keeps wheel scrolling inside its own list and can receive keyboard focus for
arrow-key or Page Down scrolling. Check the last topic at shorter desktop heights.
The docs content scrolls below the full-width header instead of scrolling the
window. Check the header divider reaches both viewport edges, section tracking
follows the content area, direct heading links land below the header, and search
and the mobile menu lock the content without shifting it. The content area can
receive keyboard focus for Page Down scrolling.

Public guides come from `docs/` in the e repository. Edit and review them there;
this site imports their groups, routes, sidebar, sitemap, and `llms.txt` entries at
build time. Set `E_DOCS_PATH` to a local e checkout while editing both repositories,
or `E_DOCS_REF` to a branch or commit. The importer bounds and validates remote
archives, accepts only the documented metadata shape, and renders Markdown without
JavaScript. Link destinations are parsed as Markdown nodes, so inline links,
images, full/collapsed/shortcut references, definitions, and URI/GFM autolinks all
receive the same import validation and route rewriting. Resolved references become
inline links so they work when sections render independently. Unsafe URL schemes fail
the import. At the final HTML serialization boundary, the renderer independently
removes unsafe URL attributes before article HTML reaches `set:html`; only HTTP,
HTTPS, mailto, and relative URLs are allowed. Raw guide HTML is dropped. Code
fences remain literal content. Run a build to regenerate the search index.

The product changelog renders published stable release assets from e's GitHub
releases. `scripts/release/notes.py` in e exports reviewed Markdown into
`release.json`; `src/sites/e/data/releases.ts` validates the asset and uses GitHub's
publication date. The page renders per request from a release list the Worker
caches for five minutes, so new releases appear without a deployment.
The page is unlisted until e's first public release: nothing links to it, the
sitemap omits it, and it asks not to be indexed. Link it from `SiteFrame` and
`site-menu` again when releases start.

Keep New features, Improvements, and Fixes in that order. Drafts, prereleases,
channel pointers, and Unreleased never appear. A failed refresh serves the last
good list for up to a day, then the empty state.
Inline code and bold render through escaped React nodes, without raw HTML.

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

Standard Aro routes use the black reading design; `/privacy` has its own light,
Archivo reading layout and Aro header. Include `/products`, `/robots`,
`/unsubscribe`, and a missing URL when checking the shared layout. Verify that
the robots transcript scrolls inside its column and that
unsubscribe GET requests only display a confirmation or status.

The homepage, Products and Writings indexes, and essays use the same small-mark,
left-aligned content position. Only the homepage has a footer, 40px below its
copy; Products and Writings have none. Check the shared logo and content
positions at desktop and phone widths. Missing URLs use the shared frame's
larger centered mark and no footer; old policy paths redirect to Privacy on Aro.
Links use the pointer cursor and reveal the spinning-square hover/focus
animation. Logo and page content use the staggered entrance animation on
navigation, disabled under reduced motion. The square on a writings row stays
beside its title, and links inside paragraphs remain underlined. Products and
Writings are compact indexes without visible headings; Products pairs each
name with a short description, while Writings pairs each title with a reading
time. Check their alignment at desktop and mobile widths. Other controls retain
their focus indicators.

`src/sites/aro/content/posts.ts` supplies the writing index, article pages,
publication metadata, and sitemap entries. Update `public/aro/llms.txt` when adding
or replacing a published essay. Retired public URLs should redirect to the index.

Both sites use email contact links rather than contact forms. Verify the
destination without sending a real message. When reviewing policies, check the
Privacy navigation, the Aro Privacy Policy heading and canonical URL, named
section anchors, update metadata, the progress marker, and the security inbox.
Confirm old policy routes on both hosts preserve queries
and land at the right section, including local preview. See [Privacy policy](legal.md) for policy boundaries and
operator verification required before publication. Do not add summary callouts
until their separate design is agreed.
