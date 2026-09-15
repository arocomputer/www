# e website

e lives at `https://e.intuitum.sh`. It shares the `intuitum` Vercel project and
Git deployment pipeline with the lab, but has an independent Next.js root layout
in `src/app/(sub)/e`. Lab routes live in `src/app/(lab)` and keep their existing
URLs, markup, and styles. Each root imports only its own stylesheet and fonts.

`src/proxy.ts` rewrites requests on `e.intuitum.sh` and `e.localhost` into `/e`.
Framework assets and explicit `/e` paths pass through. Other domains keep normal
routing. Unknown product paths return e's 404, including lab and other API paths.
The shared `/api/contact` and `/api/form-token` endpoints pass through on e's host.
The product supplies its own metadata, icon, social image, robots, sitemap,
and llms.txt. `/e` remains available for local and Git preview review; its
canonical URL is the subdomain.

## Visual identity

The headers are currently trying a user-supplied block logo at 24×30px in the
existing ink color. `brand-mark.tsx` retains the original italic mark; set
`useBlockMark` to false to restore it in both headers. The favicon uses the same
three-rectangle mark on a rounded dark square. Social artwork remains unchanged.

The layout reference is [opencode.ai](https://opencode.ai): a centered,
single reading column with continuous outer vertical lines, horizontal section
dividers, headline and installer first, then a full-width terminal and stacked
content sections. Preserve this composition.

The column has 32px of open space above and below it on desktop and 20px on
mobile. Horizontal borders above the header and below the FAQ join the
vertical rails, closing the homepage frame. The copyright and resource links sit centered
outside the frame below it, without a logo or attribution tagline. Do not run
the rails into the browser edge.

e's identity comes from its small math e mark, JetBrains Mono, neutral paper,
overlapping-square copy icon, use-case descriptions, and compact copyright
footer. FAQ disclosures use centered 8px chevrons in a 16px column with a 14px
gap to the label. Keep native details behavior. Do not reproduce the reference's
bracketed feature icons, install-method tabs, or boxed footer links. The header
has outlined Docs and GitHub buttons with a small corner radius. Installation
stays in the hero. There is no tagline, side rail, split hero, or multi-column
feature grid on the homepage. Links use text labels, without decorative arrows.

The reference's headline/body sizes are 38px/16px on desktop and 22px/15px on
mobile. The homepage contains the installer, terminal demo, capabilities, and
a short FAQ. Detailed material lives on five pages: `/docs` for getting started,
`/docs/models`, `/docs/sessions`, `/docs/customization`, and `/docs/automation`.
All are available under `/e` on local and preview hosts.
Documentation escapes the homepage frame entirely: a full-width sticky header,
60px high on desktop and 56px on mobile, with a compact centered search control,
grouped sidebar, bounded article measure, and a right-hand section index. The
section index borrows the scroll-following track behavior from
[Conductor's docs](https://www.conductor.build/docs), without copying its cards
or branding. One marker slides between section positions with a 220ms transform
transition, disabled for reduced motion. Below 1200px, section links move into an in-article
disclosure. Below 760px, the topic sidebar becomes a Browse docs disclosure.
`docs/article.tsx` renders the headings and derives navigation from the same
section definitions. `docs/docs.css` is scoped to documentation. Code blocks
copy their exact content and keep selectable text when copying fails. Their copy
icon becomes a green check for three seconds, without visible status text or
layout movement. Active sidebar links never underline; other links underline on
hover. Search focus changes its border instead of adding an outer ring.
Keep their canonicals, sitemap, and llms.txt aligned when adding pages.
GitHub links are reserved for source and release downloads. Full technical
guides are also available through `e docs` in the installed binary.

The centered Search button opens a modal, also available with Cmd+K or Ctrl+K.
An empty query lists the five docs pages, using the sidebar's page list. The
popup has no input divider, native clear X, or keyboard-instruction footer.
The Esc button and Escape key still close it. Keyboard navigation
still works for both the initial pages and search results.
Pagefind indexes the built article HTML and heading anchors, excluding navigation
and copy controls. Arrow keys select results, Enter opens the matching section,
and Escape closes the dialog and restores focus. The section index uses a short
moving line, without a separate dot.
The track ends at the first and last marker positions, without extra rail above
or below. Docs footers have a single rule, Previous on the left and Next on the
right. Both labels are links and underline only on hover. The sidebar omits
copyright, Contact, and Legal. Sidebar links, Previous, and Next explicitly target `#top` so
navigation resets to the document top, not the article below the sticky header.
Its Start and Usage group labels are bold.
Desktop docs suppress vertical overscroll bounce, while retaining normal document
scrolling and horizontal browser gestures. Both sidebars start and remain 108px
below the viewport top, without shifting before they stick. This applies only
above 760px with a fine pointer and hover support; mobile, homepage, and legal
pages keep native overscroll behavior.
Legal remains in the homepage and legal-page footers.

Text selection across e uses a pale orange wash, `#FFF0D9`, with dark ink.

`npm run build` runs `scripts/sub/e/index-docs.mjs` through `postbuild`, generating the
ignored `public/e/pagefind/` assets. Run a build before using search in local
development, and rebuild the index after changing docs content. Search loads
the index only when queried; it needs no external search service.

The installer copy control becomes a green check only after clipboard success,
then returns to the copy icon after three seconds. Repeated copies restart the timer.
Its dimensions stay fixed, and the live announcement is visually hidden so
feedback never shifts the page. The capabilities section uses three stacked
use cases with headings above prose, not a label/description table. There are
no topic links beneath it; documentation is reached through the header.

The footer's Legal link opens `/legal`, a grouped directory in the product frame.
License, privacy, and safety articles live under `/legal/`, outside the docs sidebar
and search index. `/docs/safety` permanently redirects to `/legal/safety` for old
links. Terms, privacy, and vulnerability reporting have local product pages,
adapted from the existing operator policies. Keep their emails unchanged, but
never send product visitors to the lab website for these workflows.
The directory uses category labels beside descriptive
links on desktop, stacked on mobile. Detail pages use a narrow reading column.

Supporting copy must add information. Keep the hero explanation, setup steps,
reference descriptions, and safety answers. Do not add taglines to navigation,
obvious demo captions, repeated installation hints, or recap paragraphs after
sections. Use direct section titles. Clipboard feedback appears only after use.

Below 640px section padding contracts and feature and file descriptions stack
under their labels. The terminal scrolls horizontally. All content is immediately
visible on the homepage; reduced motion disables smooth scrolling.

The main interactions are a recorded terminal replay, clipboard installation,
and native FAQ disclosures. Disclosure clicks toggle without selecting words;
mouse drags select the label without toggling. Keyboard and touch remain native.
This is shared by FAQ, in-page contents, and the mobile docs disclosure.

The terminal replay is a black surface with one square-ended scrubber: white
elapsed progress and translucent white remaining progress. No toolbar, dividers,
timestamps, or visible playback buttons. The native drag thumb is transparent so
it cannot protrude past the progress fill. Dragging seeks and pauses playback;
releasing resumes. Space on the focused slider toggles playback, arrows seek.
The playback clock uses animation frames, independently of captured terminal frame
changes, so progress moves continuously even while the recorded text is still.
It autoplays once in view, pauses offscreen and in background tabs, and starts
paused for reduced motion. It never runs a model or executes visitor input.

## Terminal evidence

`src/app/(sub)/e/_data/terminal-demo.json` contains timed terminal cells captured from a built e binary.
The recording shows a real GPT-5.6 Sol turn fixing a JavaScript slug formatter,
including reads, an edit, streamed output, and four passing tests. Idle pauses
are capped at 1.5 seconds. The old static captures remain for reference.
Capture e's default inline mode: the composer follows the conversation rather
than being pinned to the bottom. Preserve cursor position, visibility, background
colours, and reversed cells, including e's painted block cursor.
Prompt rails fill each terminal row's line height with a slightly heavier stroke,
so consecutive rail cells join without font leading breaking the line.
The tool-group dot is centered in its terminal cell rather than positioned by
the font's bullet baseline.
Tool-tree stems and elbows also fill the row spacing, with the last elbow ending
at its horizontal branch rather than extending below the final item.
Usage arrows use cell-sized vector strokes to avoid font-dependent hooked shapes.
The capture runs in a disposable workspace and temporarily copies local e auth
with private permissions. Credentials are never part of the published frames.
The replay uses a system terminal font so box-drawing characters keep their cell
width; the rest of the website retains JetBrains Mono.

Regenerate with an authenticated installed e, Node, pyte, and an e checkout:

```sh
python3 scripts/sub/e/record-demo.py
python3 scripts/sub/e/export-demo.py /printed/evidence/directory /path/to/e
```

The script reuses e's checked PTY capture/replay helpers. Raw captures remain
in a printed temporary directory. Review the generated cells before committing.
Export fails if the recording lacks the submitted task or passing test output.

The homepage title is `E / AI Agent Harness`. Contact and legal pages retain
short titles such as `e / Contact`. Documentation uses page-first titles such
as `Intro / AI Agent Harness`.
The product frame's header uses natural sticky positioning. It begins inset
with the frame and attaches to the viewport only when scrolling reaches it.

## Review and deployment

`/contact` is e's direct note form, reached from the product footer. The lab's
`intuitum.sh/contact` stays separate. Both use the same contact API, recipients,
field limits, timing tokens, honeypot, and rate limits. Updates require an unchecked
opt-in. Errors preserve the draft; success appears only after `{ ok: true }`.
Without JavaScript the form opens an email draft, and the direct email link is
always available. Test delivery states with intercepted responses, not real mail.

Run the normal lint, TypeScript, contact tests, secret scans, and production
build. Review `/e` at desktop and mobile sizes; test both panel controls,
clipboard success and failure, keyboard focus, and FAQ disclosures. Test the lab
homepage, contact, products, writing, and legal pages after routing changes.
Check docs search by click and shortcut, result selection by keyboard, section
navigation, empty results, and index-loading errors. Check the section index
while scrolling and the docs navigation at mobile widths.

For host routing, use `http://e.localhost:3000` or send a request with
`Host: e.intuitum.sh` to the local server. Verify the product root, metadata
assets, robots, sitemap, and a missing URL. Check that ordinary localhost still
serves the lab. On Vercel, attach `e.intuitum.sh` to the existing `intuitum`
project after the site is deployed through the repository's Git integration.
