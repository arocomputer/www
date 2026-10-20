# Architecture

One Astro project serves Aro and its product pages from one Cloudflare Worker.
Pages prerender to static assets; shared email endpoints render on request.

```text
src/
  worker.ts                   Worker entry: host routing, legacy redirects, security headers
  pages/                      thin route entries grouped by internal site prefix
    aro/                      aro.computer
      writings/               MDX publication pages
      privacy.astro           standalone Aro Privacy Policy
    api/                      the unsubscribe endpoint
  sites/
    aro/                      Aro assets, components, content, layout, and styles
  shared/
    email/                    subscribers, marketing mail, campaigns, and unsubscribe
    operator.ts               legal operator name
    privacy.ts                privacy notice text and stable section anchors
    policy-routes.ts          retired policy URLs and their destination anchors
scripts/
  aro/                        favicon, iOS icon, and share-card generation
  preview.mjs                 serve the built Worker and test product redirects
tests/
  email/                      campaign preview and message preparation
  routing/                    host mapping, redirects, public files, and missing pages
public/
  aro/                        stable Aro assets mapped onto clean root URLs
docs/                         contributor guides
wrangler.jsonc                Worker name, compatibility, and custom domains
```

`astro.config.mjs` gives Vite the same Aro prefix mapping during direct local
development, including files under `public/aro`. `/e` and `/wove` are Aro
product pages; former `/e/*` subpaths redirect to `/e`.

## Site ownership

A site owns everything below its directory in `src/sites`. Components do not
cross site boundaries. Route files in `src/pages` should stay thin and import
their implementation through the `@/sites` alias. The email and contact modules
in `src/shared` do not import site UI. `operator.ts` supplies Aro’s legal name.

Aro's visual specification
lives in [Design](design.md); asset sources and regeneration live in
[Artwork](aro-artwork.md).

| Aro responsibility                                | Source                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Shared fixed header and custom font               | `components/Header.astro`, `styles/header.css`                                              |
| Root layouts and named header transitions         | `layouts/Aro.astro`, `layouts/Privacy.astro`, `styles/page-transitions.css`                 |
| Homepage prose, repeating painting, footer        | `components/Home.astro`                                                                     |
| Horizontal Software gallery and status qualifiers | `components/Software.astro`, `content/products.ts`, `styles/software.css`                   |
| Privacy reading layout and section tracking       | `components/PrivacyArticle.astro`, `styles/privacy.css`                                     |
| Publication layout and typography                 | `src/pages/aro/writings.astro`, `src/pages/aro/writings/[slug].astro`, `styles/writing.css` |
| Static article diagrams                           | `components/SaveSequence.astro`, `components/SaveInterruption.astro`                        |
| Utility pages                                     | `components/SiteFrame.astro`                                                                |

Paths are relative to `src/sites/aro` unless specified otherwise. Both root
layouts import the shared header and transition CSS. The header owns a separate
view-transition snapshot so only page content blurs; reduced motion disables the
effect. `components/PageTransitions.astro` registers the early native navigation
handler in both layouts and waits for their end-of-content marker before the
snapshot. It prepares the visible gallery destination, the product return link,
and header hover/focus targets before a click. One same-origin destination is
hinted for native prerendering at a time, with HTML prefetch as the unsupported-browser
fallback. Data Saver and 2G connections skip speculative preparation. Click-time
image decoding remains the safety net. `content/product-covers.ts`,
`content/gallery-artwork.ts`, and `content/home-artwork.ts` share exact responsive
sources with their destinations. Changing documents or gallery history cancels
a pending click. No custom page fetcher or client router is involved. Unavailable artwork retains an ordinary-navigation fallback. Layouts supply their initial surface color for the
document and transition backdrop. The home wordmark is non-interactive; elsewhere it links home.

The homepage's SVG pattern pairs the painting with its vertical reflection.
Identical boundary pixels allow repetition without a hard seam. It scales with
the viewport, and content sets its height without scroll or resize scripts.
Astro generates compressed WebP derivatives at build time. Product covers and
gallery artwork use responsive candidates; the three gallery illustrations load eagerly.
Original artwork stays intact. See [Quality](quality.md) for measured payloads
and navigation constraints.
Privacy retains canonical section anchors and updates the URL hash during
reading. Former policy routes redirect to the corresponding sections.

Writings are native MDX files in `src/sites/aro/content/writings/`, loaded by the
`writings` collection in `src/content.config.ts`. Required frontmatter supplies
title, description, category, and publication date. The collection drives the
index, article routes, metadata, and sitemap; there is no parallel TypeScript
catalog. MDX imports Astro figures directly. The save article's static SVGs need
no client JavaScript or media service. Retired writing URLs redirect to the index.
See [Development](development.md) for the authoring contract and checks.

`aro.computer/privacy` is the standalone Aro Privacy Policy. Its Aro-owned
`Privacy.astro` layout and `privacy.css` use a cobalt blue surface with light-colored, bold Helvetica
text, a 600px prose column, and a small progress marker. The shared fixed header places
the lowercase Aro wordmark on the left and Software/Writing/Contact links on the right,
each in a black pill with white text that stays unchanged on hover and focus, with a light keyboard-focus outline.
It has a sticky “On this page” section navigator beside the prose on desktop,
flowing above it on mobile, with a continuous reading-progress tick scale.
Manual scrolling updates the URL fragment to the active section using history
replacement, without jumping or adding history entries. Explicit section links
retain their destination until manual reading resumes.
There are no legal appendices. The notice ends at Contact.
There is no footer on the privacy page.
Software licensing and product documentation remain in each product's repository.
Retired Aro policy URLs redirect to the notice or an appropriate section.

## Hosts and URLs

`src/worker.ts` maps apex pages and public assets onto the internal `/aro`
prefix. `/api` and `/_astro` are shared paths. Explicit `/aro` URLs redirect to
clean URLs; unknown page URLs redirect home with HTTP 302; missing assets retain HTTP 404. All responses receive security headers.

`www.aro.computer` redirects to the apex, retaining its path and query.
Product subdomains redirect every path directly to their product page, retaining
queries: `diffuse.aro.computer` → `/diffuse`, `e.aro.computer` → `/e`, and
`wove.aro.computer` → `/wove`. They have no pages, assets, or separate build.
In Worker preview, the equivalent `*.localhost` aliases stay on the local port.
The old apex `/e/*` paths redirect to `/e`. Trailing slashes on Aro routes are
normalized. Aro's retired blog and policy routes retain their redirects.

The product placeholder component supplies the cover frame for `/e` and
`/wove`, with an optional body slot. `EProduct.astro` supplies e's approved banner,
editable product note, static `ESessionBranches.astro` figure, and repository link.
Wove retains the empty grey placeholder. Both routes remain noindex during
product-page design. The shared header's
BACK link restores the corresponding Software gallery position using its fragment.

The Aro sitemap and `public/aro/llms.txt` describe the public pages. Update these
indexes when public routes change; do not index redirects or placeholders.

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
