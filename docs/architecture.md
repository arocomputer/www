# Architecture

One Astro project serves three independent websites and a shared set of server
endpoints, deployed as one Cloudflare Worker. Pages prerender to static assets;
the endpoints and the changelog render on request.

```text
src/
  worker.ts                   Worker entry: host routing, legacy redirects, security headers
  pages/                      thin route entries grouped by internal site prefix
    aro/                      aro.computer
      writings/               essay pages
    aero/                     aero.aro.computer; /aero preview on the apex host
    e/                        e.aro.computer; /e preview on the apex host
      docs/                   imported guides
      legal/                  product policies
    api/                      contact, form-token, and unsubscribe endpoints
  sites/
    aro/                      Aro assets, components, content, layout, and styles
    aero/                     Aero assets, components, layout, and styles
    e/                        e assets, components, release data, layouts, and styles
  shared/
    contact/                  note validation, timing tokens, and rate limits
    email/                    subscribers, marketing mail, campaigns, and unsubscribe
    operator.ts               legal operator name shared by the sites
  generated/                  docs.json, imported from arocomputer/e (not committed)
scripts/
  aro/                        favicon, iOS icon, and share-card generation
  e/
    docs/                     guide import and search indexing
    recording/                provider-backed PTY capture and cell export
    social/                   share-card generation and its font
    video/                    source frames, renderer, and MP4 export
  preview.mjs                 serve the built Worker locally on both hosts
tests/
  contact/                    shared contact behavior
  e/                          docs, playback, recording, and release behavior
  email/                      campaign preview and message preparation
  routing/                    host mapping, redirects, public files, and missing pages
public/
  aro/                        stable Aro assets mapped onto clean root URLs
  aero/                       stable Aero favicon and security policy
  e/                          favicon, demo video, poster, and Pagefind assets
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

The three sites have separate root layouts and stylesheets. Every aro.computer
route renders inside `SiteFrame`: the mark, the page's own `<main>`, and a
footer holding Products, Writings, GitHub, Contact, and Legal, in that order:
the work first, the boilerplate last. The
mark keeps the same size and position on every route, and links home on all of
them but the homepage. The canvas is black with white Montserrat.

The homepage holds "We develop useful software. In the open." set large and
placed about a third of the way down rather than at the centre of its row. It
carries no other content. Every other route reads in one 680px column under the
mark: the writings index and essays, the products index, the legal directory,
individual policies, the robots transcript, unsubscribe states, and missing
pages. The writings and products indexes share one row style, `entry-list`,
where a row carries a meta line, a title, and an optional summary.
`PageFrame` adds that column and the document type scale for policies and
utility pages.

Navigation and footer links carry no underline and dim on hover. A writings row
dims its title alone, leaving the meta line, summary, and rule steady. Links inside a
paragraph keep a standing underline, since colour alone would not mark them.
Nothing on the site animates on entrance, and the cursor stays the native arrow.

Published writing lives in `src/sites/aro/content/posts.ts`; the retired essay
redirects to the index.

e uses JetBrains Mono and a centered page frame. It follows the system
light/dark preference automatically. Semantic custom properties at the top of
`src/sites/e/styles/site.css` define its colors with `rgb()` and `light-dark()`, while page styles
refer only to those properties. The main background is `rgb(247 247 244)` /
`rgb(16 15 12)`. Docs override the surface tokens with `rgb(253 253 252)` /
`rgb(21 20 16)` for a distinct reading canvas. Secondary text and rules derive
from the shared foreground with `color-mix()`. The terminal stays pure black,
and the pale green accent marks text selection and input focus outside the
contact form.

Aero uses the same Montserrat package as aro.computer for interface text. Its
landing page pairs a monochrome white canvas and detached liquid-glass
navigation. The header uses the official mark, while the official wordmark sits
above the centered product statement. Bundled marks live in
`src/sites/aero/assets`; stable host files live in `public/aero`. The site lives
under `/aero` internally and at the clean root of `aero.aro.computer`.

Code that is part of a feature but not a route lives under its `src/sites`
owner. The native video player lives in `src/sites/e/components/demo`. The video renderer lives in
`scripts/e/video` and the PTY capture and cell export in `scripts/e/recording`;
only the MP4 and poster are served to visitors.
The generated documentation index supplies the topic order for the desktop
sidebar, mobile menu, empty search results, sitemap, and `llms.txt`. It also
routes e's `start/getting-started.md` to `/e/docs`, so the docs root is the
repository's guide rather than a page written here.

## Hosts and URLs

`src/worker.ts` answers every request before Astro. On `e.aro.computer` and
`e.localhost` it rewrites paths into the `/e` tree, so `/docs` serves `/e/docs`.
Any `/e` or `/e/...` path on those hosts redirects (308) to the same path
without the prefix, preserving query parameters, so visitors reach
`e.aro.computer/docs` rather than `/e/docs`. A trailing slash redirects to the
bare path on every host. Legacy paths (`/blog`, retired guide slugs in
`src/sites/e/data/docs-aliases.ts`, `/docs/safety`) redirect there too, and every
response gets the browser security headers.

The retired `intuitum.sh`, `www.intuitum.sh`, and `e.intuitum.sh` hosts redirect
to their Aro equivalents before path routing. The redirect preserves the path
and query string. `www.aro.computer` redirects to the apex host too.

All three sites have internal prefixes. The Worker maps ordinary apex requests
onto `/aro`, e's host onto `/e`, and Aero's host onto `/aero`. On the apex host,
`/e` and `/aero` remain product previews. Product components therefore keep
their internal prefix in links. On e's host, `/api/contact` and
`/api/form-token` reach the shared handlers. Missing paths use the current
site's 404 page.

Public assets retain their clean URLs even though every site owns a named
directory under `public`; the Worker applies the same prefix mapping it uses for
pages. `public/e/pagefind/` is generated by
`scripts/e/docs/index-docs.mjs`, which indexes compiled articles after a build.
Moving a route group or source component does not require moving a public asset.

The lab's sitemap and `public/aro/llms.txt` describe its public routes. e owns its
sitemap, robots, llms.txt, and social image under its route tree. Its
theme-adaptive favicon stays at `public/e/icon.svg`; the Worker serves it for
`/favicon.ico` on e's host.
The Aero host follows the same prefix model: it maps clean public paths onto
the `/aero` route and public trees, serves `public/aero/icon.svg` as its favicon,
and publishes its own RFC 9116 security file.
Update these indexes when a public route changes. Each robots.txt ends with its
own commented mark: Aro's mark and e's three bars. The artwork does
not change crawler directives.

## Naming and changes

Use lowercase kebab-case for TypeScript, CSS, and ordinary files, and PascalCase
for `.astro` components. Python modules use snake_case. Page and endpoint files
are named after their URL. Name modules after what they own.

Keep implementation contracts beside the code. Contributor procedures belong in
these guides. Avoid configuration switches for retired features and wrappers
that only rename an existing operation. Add a shared module when there is an
actual shared consumer.

Public URLs, API payloads, legal text, and contact protections are behavior.
A file move must preserve them. Follow the [development checks](development.md)
after structural changes.

`/install.sh` on the e domain serves the installer from the e repository, cached
for five minutes. Upstream errors return 502 so `curl -f` fails before the shell
runs anything. The website does not maintain a separate installer copy.
