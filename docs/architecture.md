# Architecture

One Astro project serves two independent websites and a shared set of server
endpoints, deployed as one Cloudflare Worker. Pages prerender to static assets;
the endpoints and the changelog render on request.

```text
src/
  worker.ts                   Worker entry: host routing, legacy redirects, security headers
  pages/                      thin route entries grouped by internal site prefix
    aro/                      aro.computer
      writings/               essay pages
      privacy.astro           standalone Aro Privacy Policy
    e/                        e.aro.computer
      docs/                   imported guides
    api/                      the unsubscribe endpoint
  sites/
    aro/                      Aro assets, components, content, layout, and styles
    e/                        e assets, components, release data, layouts, and styles
  shared/
    email/                    subscribers, marketing mail, campaigns, and unsubscribe
    operator.ts               legal operator name shared by the sites
    privacy.ts                privacy notice text and stable section anchors
    policy-routes.ts          retired policy URLs and their destination anchors
  generated/                  docs.json, imported from arocomputer/e (not committed)
scripts/
  aro/                        favicon, iOS icon, and share-card generation
  e/
    docs/                     guide import and search indexing
    social/                   share-card generation and its font
  preview.mjs                 serve the built Worker locally on both hosts
tests/
  e/                          docs, install route, and release behavior
  email/                      campaign preview and message preparation
  routing/                    host mapping, redirects, public files, and missing pages
public/
  aro/                        stable Aro assets mapped onto clean root URLs
  e/                          favicon and Pagefind assets
docs/                         contributor guides
wrangler.jsonc                Worker name, compatibility, and custom domains
```

`astro.config.mjs` gives Vite the same Aro prefix mapping during direct local
development, including files under `public/aro`.

## Site ownership

A site owns everything below its directory in `src/sites`. Components do not
cross site boundaries. Route files in `src/pages` should stay thin and import
their implementation through the `@/sites` alias. The email and contact modules
in `src/shared` serve multiple sites and do not import site UI. `operator.ts`
supplies the legal name used by the sites.

The two sites have separate root layouts and stylesheets. Most aro.computer
routes render inside `SiteFrame`: the centered mark and the page's own `<main>`.
These routes have no site-wide footer. These standard pages use a black canvas
and Helvetica; the canonical Privacy document has its own light layout.

The homepage, Products and Writings indexes, and essays use `LandingFrame`: a
small mark and a left-aligned 470px Helvetica column, with content starting at
the same vertical position. Only the homepage has the link footer, 40px below
its copy. Products is a compact linked list of product names and short
descriptions; Writings is a compact title and reading-time list. Essays use
article-specific prose styling. The robots transcript, unsubscribe states, and
missing pages use the 680px
`SiteFrame` column. `PageFrame` adds the document type scale for utility pages.
The former policy routes now redirect to sections of Aro's canonical Privacy page.

Links use the pointer cursor and reveal a spinning square on hover or focus.
The logo and page content enter with a staggered fade, blur, and slight rise on
each page load/navigation. Both effects are disabled for reduced-motion
preferences. Links inside paragraphs keep a standing underline.

Published writing lives in `src/sites/aro/content/posts.ts`; the retired essay
redirects to the index.

e is light only. Normal pages outside the docs read in one 576px column in the
left half of the page (`SiteFrame`), under a header holding the mark and the
page links. The docs keep
their own full-width bar above a scrolling content
area containing the sidebar, article, and page index. The scrollbar starts
below the bar, and its gutter stays stable between short and long guides. Type
is IBM Plex Sans for prose and IBM Plex Mono for code and labels, declared in
`E.astro` with `font-display: block` and preloaded so text never paints in a
fallback and swaps. The product name renders as Euler's e through
`Name.astro`, an inline SVG over a plain text "e". Semantic custom properties
at the top of `src/sites/e/styles/site.css` define the colors, and page styles
refer only to those properties; secondary text and rules derive from the ink
with `color-mix()`. The blue accent marks the primary button, focus rings, and
the favicon; text selection keeps the browser's own color. Most links keep the
native arrow cursor; the docs logo uses a pointer. Navigation between e pages
uses native cross-document view transitions: a brief fade through paper with
a slight blur. Browsers without support navigate normally. FAQ answers slide
open (`src/sites/e/scripts/faq.ts`); both effects stop under reduced motion.
Missing paths render `NotFound.astro`, centered.

`aro.computer/privacy` is the standalone Aro Privacy Policy. Its Aro-owned
`Privacy.astro` layout and `privacy.css` use a light, regular-weight Archivo
reading surface, Aro branding, a 600px prose column, and a small progress marker.
It has a sticky “On this page” section navigator beside the prose on desktop,
flowing above it on mobile, with a continuous reading-progress tick scale.
There are no legal appendices. The notice ends at Contact.
Software licensing remains in e's repository and product safety in its docs.
Old policy routes
on both hosts redirect to the notice, relevant privacy sections, or the maintained
software license and sandboxing guide. There is no legal directory. The shared
privacy route map and product redirect map drive the Worker's public and normalized
internal-prefix dev redirects. Product policy routes move to the Aro host (the
local apex in preview); dev redirects omit referrers to avoid product routing
loops. Sitemaps index only the canonical Aro page, not the old redirect routes.

Code that is part of a feature but not a route lives under its `src/sites`
owner.
The generated documentation index supplies the topic order for the desktop
sidebar, mobile menu, empty search results, sitemap, and `llms.txt`. It also
routes e's `start/getting-started.md` to `/docs`, so the docs root is the
repository's guide rather than a page written here.

## Hosts and URLs

`src/worker.ts` answers every request before Astro. `aro.computer` serves Aro
and `e.aro.computer` serves e, each at clean paths. e's old home under
`aro.computer/e` redirects to the same path on `e.aro.computer`, preserving the
query. A trailing slash redirects to the bare path on either host. Legacy paths
(Aro's `/blog`; e's retired guide slugs in `src/sites/e/data/docs-aliases.ts`,
`/docs/safety`, and `/contact`) redirect to their current paths, and every
response gets the browser security headers.

`www.aro.computer` redirects to the apex host before path routing and preserves
the path and query string.

Both sites have internal prefixes. The Worker maps apex requests onto `/aro`
and e's host onto `/e`, and redirects a request that names its own prefix to
the clean path. Components link by public path (`/docs`, not `/e/docs`).
Missing paths use the current site's 404 page.

Public assets retain their clean URLs even though every site owns a named
directory under `public`; the Worker applies the same prefix mapping it uses for
pages. `dist/client/e/pagefind/` is generated by
`scripts/e/docs/index-docs.mjs`, which indexes compiled articles after a build.
Moving a route group or source component does not require moving a public asset.

The lab's sitemap and `public/aro/llms.txt` describe its public routes. e owns its
sitemap, robots, llms.txt, and social image under its route tree. Its
favicon stays at `public/e/icon.svg` and is linked from e's pages.
Update these indexes when a public route changes. The artwork does not change
crawler directives.

## Naming and changes

Use lowercase kebab-case for TypeScript, CSS, and ordinary files, and PascalCase
for `.astro` components. Python modules use snake_case. Page and endpoint files
are named after their URL. Name modules after what they own.

Keep implementation contracts beside the code. Contributor procedures belong in
these guides. Avoid configuration switches for retired features and wrappers
that only rename an existing operation. Add a shared module when there is an
actual shared consumer.

Public URLs, API payloads, and legal text are behavior.
A file move must preserve them. Follow the [development checks](development.md)
after structural changes.

`e.aro.computer/install.sh` serves the installer from the e repository, cached
for five minutes. Upstream errors return 502 so `curl -f` fails before the shell
runs anything. The website does not maintain a separate installer copy.
