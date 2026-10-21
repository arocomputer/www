# Development

## Start

Use Node.js 22 or newer and the committed npm lockfile.

```sh
./x setup
npm run dev
```

`npm run dev` serves Aro at <http://localhost:4321>, including `/diffuse`,
`/e`, and `/wove`. There is no external documentation checkout or import step.
The configured port is 4321; check startup output when other worktrees run.
Choose a different port with `npm run dev -- --port 4323`.

Vite dependency caches are separated by command and mode in
`node_modules/.vite/aro-*`. Keep this separation: production sync/build commands
otherwise invalidate optimized content modules referenced by the running
Cloudflare dev Worker, causing Writing to return 500. When changing this setup,
load `/writings` and its MDX article in dev, run `./x check` without stopping dev,
then reload both routes and verify they still return rendered pages.

```sh
npm run preview                            # build, then serve the Worker
node scripts/preview.mjs --port 8790       # serve an existing build
```

Check host redirects, security headers, and API endpoints against the built Worker.
At <http://localhost:8787>, `diffuse.localhost`, `e.localhost`, and
`wove.localhost` redirect to their local product page on the same port.

The pages, tests, and build need no email credentials. See
[Contact and email](contact.md) for configuration.

## Checks

`./x` defaults to `./x check`, the complete local validation entrypoint. It checks
formatting without rewriting source, workflow policy, infrastructure tests, lint,
types, behavior tests, the build, and Worker
routes. Generated type/build files are expected; maintained source is not rewritten.
`./x help` lists individual checks used by CI's existing jobs.

`./x setup` installs dependencies and checksum-pinned workflow tools once per
checkout. Workflow validation fails if those tools are missing rather than
downloading them during a check. Use `./x check` for the full local checks and
`npm audit --audit-level=high` for the separate network audit. Format only touched
files with Prettier instead of rewriting the whole tree.

| Command                        | Checks                                                             |
| ------------------------------ | ------------------------------------------------------------------ |
| `npm run format`               | Rewrite formatting across the entire repository                    |
| `npm run format:check`         | Check formatting without changing files                            |
| `npm run lint`                 | TypeScript and Astro lint rules                                    |
| `npm run typecheck`            | `astro check` over pages, components, and modules                  |
| `npm run workflows`            | Checksum-pinned action syntax and workflow security                |
| `npm run test:infra`           | CI selection/gates, deployment decisions, failure reporting, tools |
| `npm test`                     | Campaign safety and native navigation readiness policy             |
| `npm run test:routes`          | Host routing, legacy redirects, and favicons on the built Worker   |
| `npm audit --audit-level=high` | Known high-severity dependency vulnerabilities                     |
| `npm run build`                | Static pages and the Worker bundle                                 |

Recording tests require Python 3. The route tests require `npm run preview` at
port 8787. For another port:

```sh
ROUTING_TEST_ORIGIN=http://localhost:8790 npm run test:routes
```

`npm run build` runs `astro build`. It
needs no secrets; the Worker reads them at runtime.

Run focused tests while editing, then format, run `./x check`, and run the separate
network audit before a release. CI validation routes through the same entrypoint. Formatting excludes
generated assets.

## Browser review

Inspect changed pages at a desktop width and around 390px. Check keyboard focus,
reduced motion, wrapping, scroll position, and the last control on the page.
Report what was actually inspected.

Check the shared header, product VIEW/BACK navigation, text wrapping, and
reduced motion. Routing checks cover the apex, all product redirects, retired
paths, policy pages, public assets, and unknown URLs.

## Generated files and troubleshooting

- `dist/` is the build (static assets and the Worker), `.astro/` Astro's
  generated types, and `.wrangler/` local Worker state. All are safe to delete;
  rebuild afterward.
- Page-specific browser and touch icons come from `src/sites/aro/assets/favicon/`
  through `Favicon.astro`. All five painted variants use the same 1110px square
  crop: their solid silhouette occupies about 99% of the width and 96% of the
  height, optically matching Google's full-canvas circular favicon without
  clipping the painted edge. Preserve that padding when replacing artwork.
- Fallback public ICO and Apple icon files come from `scripts/aro/icons/generate.sh`,
  which needs ImageMagick and uses the homepage’s painted orange mark. Page-specific
  variants continue to be generated by Astro; the script does not redraw their sources.

## Aro writings and contact

Aro's studio and utility pages use a light canvas; `/products` uses orange and `/privacy` retains its own
Helvetica reading layout on cobalt blue, with a left wordmark and right-hand navigation. Include `/products`, `/writings`, an essay,
`/robots`, `/unsubscribe`, and a missing URL when checking the shared layout.
Verify that the robots transcript scrolls inside its column and that unsubscribe
GET requests only display a confirmation or status.

For missing page URLs, verify a 302 redirect to `/` without carrying the query.
Missing asset requests must retain HTTP 404 rather than receiving homepage HTML.

All Aro pages, including product pages, share the fixed, overlaid capsule header.
Check Home, Software, Writing, an essay, Privacy, and utility pages. The header
stays 6px from the top and 12px from the sides while scrolling, with 24px pills
and 4px navigation gaps. Contact remains anchored to the right edge.
Only the homepage logo is non-interactive. Its custom wordmark font has a 9px visible letter height inside a
60 × 24px capsule on every Aro page; check clean edges, centered placement, and
no collision with navigation at 320px. Writing pages have no footer or introduction rail.
After wordmark changes, check font loading in both Aro layouts and compare weights
400, 500, 600, and 700 at large and pill sizes, on light and dark backgrounds
and at 1×/2× pixel density. Width and spacing vary with weight; check balanced
spacing, open counters, and no fallback font flash. The font intentionally covers only
the wordmark letters; body text stays in Helvetica.

The homepage is a long company introduction in 20px bold type over repeating
artwork. Check that the centered paragraph column is at most 560px wide and fits the viewport.
The paragraphs have black text directly over the painting, no padding or background,
30px line height, and 16px gaps. Verify black selection with white text on Aro pages
(reversed to pure white selection with black text on Privacy),
that the header cannot be selected or dragged, and that its links remain usable.
Check at 1536px, 390px, and 320px: readable paragraph wrapping, a large
opening drop cap, first-line indents on later paragraphs, and no horizontal
overflow. Scroll through the image/reflection joins (at multiples of 150vw) and
the pair repeat (300vw). The artwork should remain continuous, with 40–96px of
space between the final paragraph and the footer. Check that the copyright has
a 2.5px left inset matching the font's bottom gap and the Privacy pill sits 12px
from the right edge. The black copyright
sits flush at the page bottom and scrolls away normally; the Privacy pill has
6px below it. Check this at desktop and mobile widths,
and that Privacy opens `/privacy`. Verify the header remains 6px from the top as
text scrolls beneath it. Check header links, the non-interactive home logo, skip
navigation, and visible keyboard focus. Native page transitions briefly blur and
fade all content except the shared header pills, which stay sharp and stationary.
Transitions opt out under reduced motion.
Sample the crossfade between colored pages and home: the outgoing root snapshot
must remain opaque while the incoming one fades in. Check a cold home wordmark
click on a slow connection: preparation stays on the current page until the
painting decodes, without fetching it on unrelated page loads.

Check `/products` as a horizontal gallery: Diffuse first, e second, Wove third.
Each item occupies one viewport, with high-resolution recreations of the original artwork displayed up to 340px.
At 1536 × 1024, 1366 × 768, 390 × 844, and 320 × 568, verify the complete
caption fits and the document never scrolls vertically. Check short landscape
windows too; artwork scales with height rather than clipping the copy.

Drag from both blank space and artwork: movement must not open a product link,
while an ordinary click or Enter still must. Click blank space with one product
off-center and with two partially visible: open the only visible product or the
one nearest the click, respectively. Check a fresh click after dragging, taps,
modified link clicks, and header navigation. Verify wheel and trackpad movement,
touch swipes, Left/Right, Home/End, keyboard focus, first/last boundaries, and
unchanged positions after releasing a drag or wheel gesture. The header stays fixed. Preserve Wove's development
qualifier. The gallery uses native horizontal overflow without snapping or automatic centering, with
local script enhancements in `Software.astro`; the rest of the site remains
normally scrollable. Archived concepts live in `docs/design-explorations/products/`.

Diffuse links to `/diffuse`, a charcoal page with a generated cover and integrated lockup,
kept out of search while its content is being designed. The frame lives in
`src/sites/aro/components/Diffuse.astro`. Verify the caption's VIEW pill, direct navigation,
browser Back, and the Software header link. The shared `PageTransitions.astro` `pagereveal` handler
selects the vertical cross-document transition for the gallery and `/diffuse`, `/e`, or `/wove`; its
CSS lives in `page-transitions.css`. The header stays stationary. Check reduced
motion and short mobile windows; the additional pill must not clip the caption.
Test both cold and cached artwork, including direct product entry followed by BACK.
The visible product should prepare before the click; dragging between products
must update both the fragment and preparation target without adding history.
Test immediate clicks too: VIEW must keep the gallery visible until the
selected responsive banner decodes, then run the slide with its cover present.
Check reduced motion, Data Saver, browser prerender support and the prefetch fallback.
Check busy feedback, reused banner transfers, modified/external links, cancelling
a pending choice (including same-document Back/Forward and fragment changes),
failed images, and reduced motion. The ordinary-navigation
fallback is for unavailable artwork, not normal first visits. Both layouts include the `aro-page-ready` marker
used by the shared render-expectation link. The dev routing middleware must leave
Astro's `/_image` endpoint untouched. Read [Quality](quality.md) for payload
measurements and network constraints.

e's product note lives in `EProduct.astro`. Its copy was checked against
`arocomputer/e` at `d8b28dd`: the built-in tools, provider registry, session
persistence and terminal session controls, extension and resource guides, CLI
automation, and Rust SDK. Use those sources when updating claims. The page
describes conversation branching separately from file edits, and does not
advertise the archived browser experiment or paused package distribution.
Verify editing, deletion, native undo without a retained selection, and reload
restoring the authored note. The GITHUB pill and non-editable session diagram
stay outside the text editing flow. Check the diagram's desktop and mobile
compositions and keep its labels readable.

Writings are authored as `.mdx` files in `src/sites/aro/content/writings/`.
Astro's MDX integration and the `writings` content collection validate and render
them natively. Add a file with a lowercase, hyphenated filename (the public slug)
and this required frontmatter:

```yaml
---
title: A descriptive title
description: A short description for the index and page metadata.
category: Engineering
published: 2026-10-19
---
```

Use the category that describes the work, such as Research, Engineering,
Infrastructure, or Announcement. Write the body in Markdown starting at `##`;
the layout renders the title and date. MDX can import Astro components for
static figures, as the current article does with `SaveSequence` and
`SaveInterruption`. Follow [Design](design.md) for composition and editorial
constraints: no video, live stages, or instructional subtext. Keep diagrams
server-rendered; supply SVG titles/descriptions and a mobile composition when
the desktop geometry would make labels too small. Shared styles cover
headings, lists, links, quotes, inline/fenced code, tables, images, and captions.
Add `writing-wide` to a figure when it should span the wider article canvas.
Dates are displayed in UTC so they do not shift by the reader's timezone.
The collection automatically supplies the index, article routes, metadata, and
sitemap. Update `public/aro/llms.txt` when adding or replacing a publication.
Retired public URLs should redirect to the index.

Check the article link and its All writings → return link. Both pages use the
painting's yellow (`#faae11`), black Helvetica, and a centered 720px reading
column. Articles have a wider centered title and optional full-width figures.
Check excerpts, category, dates, keyboard focus, reduced motion, and wrapping
at 1536px, 390px, and 320px. The index has one divider beneath Writings and no
rules between entries. Retired articles are absent from the index and sitemap.

Aro uses email contact links rather than contact forms. Verify the
destination without sending a real message. When reviewing policies, check the
Privacy navigation, the Aro Privacy Policy heading and canonical URL, named
section anchors, update metadata, the progress marker, and the security inbox.
Confirm old Aro policy routes preserve queries
and land at the right section, including local preview. See [Privacy policy](legal.md) for policy boundaries and
operator verification required before publication. Do not add summary callouts
until their separate design is agreed.

## Native browser reading and sharing

Home, essays, and Privacy expose an Article with a headline and article body.
The loading cover leaves this markup rendered while waiting for the wordmark
and required artwork. Both layouts dispatch `aro:content-ready` immediately before
`aro-page-ready`, allowing a cached composition to release synchronously before
first paint. The gate's CSS is inline so it cannot arrive after the content.
Reader availability is still determined by Safari; verify
it on a real Safari device after a cold load and after Back navigation. Chromium
checks cannot certify Safari Reader. Do not change the screen composition or
remove readiness waits to satisfy reader heuristics.

Both layouts import print-only styles for continuous, unclipped documents with
plain backgrounds. Check Print / Save as PDF on Home, an essay, Privacy, and the
Software gallery, including while artwork is pending. Check the article's title,
description, canonical URL, and shared image in link-preview metadata.

For the painted homepage, check Safari with its toolbar expanded and collapsed,
in portrait and landscape. The artwork should reach behind browser controls,
while header links and the footer remain inside the safe area. Short viewports
and enlarged text must still scroll to the final paragraph and Privacy link.
Desktop Chromium cannot reproduce Safari's toolbar compositing; verify this
edge treatment on an iPhone before release.

## Cold-load performance

Measure the built Worker rather than Astro's image-transforming development
server. Clear browser cache between runs, throttle download bandwidth, and time
removal of `data-artwork-pending` rather than DOMContentLoaded: the latter can
finish before the composition is ready. Include a warm revisit, gallery-to-product
navigation and Back, writing, Privacy, and a failed image request. The loading
contract still requires the wordmark and visible artwork; never shorten a
successful image wait solely to improve a timing score.

The homepage delivery tile is generated with `python3 scripts/aro/home-artwork.py`;
see [Artwork](aro-artwork.md). Compare screenshots and the original lossless master
when changing encoding. Desktop Chromium throttling does not certify iOS Safari
performance or reproduce a real mobile network.

Product image sizes are shared by rendering and navigation preparation. Gallery
`sizes` must match `software.css`: its more specific short-height `:has()`
rule wins over the mobile width rule, and the narrow-screen card can be smaller
than 300px because of its side padding.
Cover candidates include 540/1080/1620 pixels for the minimum 540px source area
at 1×/2×/3× density. Check chosen sources at 390×844, 390×600, and 844×390;
retaining full visible resolution matters as much as reducing transfer size.
