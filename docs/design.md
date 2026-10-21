# Aro design

This is the canonical visual and editorial guide for contributors to
`aro.computer`. Read it before changing a page, component, illustration, or
article figure. Aro is a software company with an independent design studio's
sensibility: clear language, deliberate typography, distinctive artwork, and
carefully composed space.

The page specifications below describe the implemented design. The editorial
rules also record explicit user preferences for new work; an existing component
is not a precedent when it conflicts with those rules.

## Shared identity

Use Helvetica, with the existing Helvetica Neue and Arial fallbacks, for body
copy and headings. The custom Aro Wordmark font belongs only to the logo. Do not
extend it to article text or navigation. Preserve its drawn proportions and
spacing; see [Artwork](aro-artwork.md) for sources and maintenance.

Every Aro page shares the small black capsule header: fixed 6px from the top,
12px from either side, with 24px-high pills and 4px navigation gaps. The wordmark
sits in a 60px-wide pill at the left; Software, Writing, and Contact sit at the
right. Navigation is 9px bold uppercase Helvetica with deliberate tracking.
The homepage mark is non-interactive; elsewhere it links home. Keep this geometry
consistent across surfaces and while scrolling. Allow content and focus targets
enough clearance beneath it.

At widths up to 640px, replace the right-hand link row with a 32 × 24px black pill
containing a custom filled left chevron with a 7px visible height and heavier
arms that visually match the Aro wordmark. Its expanded hit area is 44px. Tapping reveals
the navigation as one intact row sliding left from the toggle over 220ms,
matching Back’s easing, with no opacity animation. The row retracts into that
same edge on close while the toggle stays fixed. A clipped viewport makes the
pills emerge from that edge without stretching their shapes. Keyboard focus
rings sit inside the end pills to remain visible. Reduced motion removes
the animation. Escape, outside
clicks, and leaving the header close it; closed links are inert. Desktop navigation
stays inline.

Weights and sizes establish a specific hierarchy. Bold homepage prose and compact
product labels coexist with regular-weight writing titles. Do not make every
heading huge or every surface typographically identical. Use alignment, spacing,
thin rules, and changes in weight before adding containers or decoration.

## Page compositions

Page colors belong to their contexts. They connect through the painting's palette
without making every page or diagram equally loud.

| Surface                | Composition and typography                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Home                   | Full-bleed painting behind black text. A centered capsule heading connects to a frosted grey essay panel. The headline uses 9px bold type; essay text is 11px bold black with 1.5 line height, paragraph indents, and 0.8em paragraph gaps. The painting follows the article's full height; the copyright and Privacy pill scroll with the page.                                                                               |
| Privacy                | Cobalt `#0239d2`, white and pale text, a 600px prose column, and 16px bold body text with 24px line height. Section navigation sits alongside the article on desktop and above the prose on narrow screens. Preserve legal hierarchy, anchors, and qualifiers.                                                                                                                                                                 |
| Software (`/products`) | Orange `#f74d10`, high-resolution recreations of the original artwork displayed up to 340px, and bold black Helvetica. A viewport-height horizontal gallery starts on Diffuse, followed by e and Wove. One product per viewport creates wide gaps. Mouse drag, wheel, touch, and keyboard browse the collection; no snapping, automatic centering, vertical scrolling, or instructional text. Keep the development qualifiers. |
| Writing                | Golden `#faae11` with black Helvetica. Periodic-inspired publication spacing: 720px prose, 20px/32px on desktop and 18px/28.8px on mobile. Article titles can reach 940px wide and figures 1120px, constrained by the viewport. Titles and section headings use regular weight. The index and articles have no introduction rail or footer.                                                                                    |
| Utility pages          | The existing light canvas and restrained reading column beneath the same header. Keep status, confirmation, and error content direct and readable.                                                                                                                                                                                                                                                                             |

Unknown page URLs temporarily redirect to the homepage. There is no custom 404
canvas or search interface. Missing assets and API requests retain error responses.

Both document layouts share `styles/scroll.css`: solid-color pages retain native
overscroll and refresh gestures on touch and trackpad devices. Home disables
vertical overscroll on the root to prevent Safari exposing a plain area beyond
the artwork; normal page scrolling and horizontal browser gestures remain native.
The painted homepage opts into `viewport-fit=cover` so its root artwork can fill
Safari's edge areas. Header, article, and footer spacing includes the device's
safe-area insets. Keep `min-height: 100dvh` on desktop and natural overflow: short screens,
landscape, and enlarged text must still be able to reach the full essay and footer.
On mobile, use `100svh` for the homepage so expanding browser controls do not
push its footer down. Start the essay 44px below the top safe area and keep
copyright and Privacy in one flow row, with a 16px gap after the essay and a
12px bottom safe-area inset. Taller text and shorter screens retain scrolling.
Paint solid surfaces on the root
canvas. Home uses a self-contained SVG tile on that canvas, with the original
painting followed by its vertical reflection, repeating every 300vw. Keep its
body transparent so there is no paper layer behind the artwork. Use the painting's
cobalt `#0239d2` as its solid root fallback and theme color, so browser chrome
sampling the canvas does not produce a paper-colored top band. Check both page
edges on a real Safari device.
The Software gallery retains its own horizontal scrolling behavior.

Pages reveal their composition only after the wordmark font and, where present,
the home background or visible product artwork decode. A temporary opaque cover
keeps the same coordinated visual reveal without marking article text hidden
from browser reading tools. Home preloads the same tile used for its root background.
At the end of the body, cached images and a ready font release the cover synchronously
before the document render barrier opens; cold resources still wait for decoding.
Do not postpone this check until DOMContentLoaded or unrelated deferred scripts.
Use `ArtworkReady.astro` for this first-load contract, alongside navigation
preparation; do not wait for offscreen diagrams or unrelated assets. Font/image
errors and a 20-second stalled-request deadline release the page. With JavaScript disabled,
content remains visible. Check cold loads as well as prepared navigation.

The homepage headline capsule extends equally from its unchanged centered label
to align its left edge with the A in the opening “Aro.” Its mirrored inset is
70.83px within the prose column; on narrow screens retain enough width for the label.
A grey translucent panel shares that width, overlapping 12px beneath the capsule
to form a connected dropdown-like shape. Its top corners are square and its bottom
corners have a 12px radius, matching the 24px-high capsule's ends; backdrop blur
softens the painting behind it. Use a light grey (230, 230, 230) tint at 75% opacity over a
22.8px blur with 45% saturation. Preserve backdrop contrast so softened artwork
remains visible rather than becoming a flat grey fill. The essay lives inside it in black
11px bold Helvetica, with 1.5 line height and no drop
cap. The panel grows with its text and uses 24px top padding and 16px side/bottom
padding.

These are reading measures and compositional relationships, not permission to
force desktop widths onto a phone. Preserve margins, readable text, and clear
ordering as layouts narrow. Wider figures should earn their space by explaining
something that benefits from it.

The saved [products concepts](design-explorations/products/README.md) are archived
explorations, not the current layout or approved replacement artwork.

The gallery's empty space opens the nearest visible product when clicked or
tapped. If only one product is visible, it owns the surrounding gallery space,
even when off-center. When two are visible, their horizontal centers determine
which is nearer. Direct product links and header links keep their own targets;
dragging never opens a product. Keep free scrolling without snapping. The URL
fragment follows the visible product nearest the gallery center using history
replacement. It must not remain on the entry product after scrolling. After a
brief pause on a product, prepare that product's page and artwork before VIEW.
Load the gallery illustrations eagerly, giving the visible product high fetch
priority and offscreen products low priority (Diffuse is the initial default).
Use responsive candidates sized for the displayed artwork and device density;
keep the same encoding quality. Prepare the return trip after the
current product cover finishes, and prepare header destinations on hover/focus.
Respect data-saving preferences and keep external Wove navigation external.

Diffuse's gallery caption ends with a centered black VIEW pill, 72px below the
description, linking to
`/diffuse`. The product page starts with a rounded citron illustrated cover on
the `#191919` background sampled from the approved reference. The frame is a shallow cover banner
60px from the top with 64px side margins, 24px corners, and the artwork's 3:1
aspect ratio to preserve the full composition. A 180px minimum height
keeps the cover legible on narrow screens. At widths of 520px or less, it retains a 90px top inset, with 48px side margins and 16px corners. The generated cover shows
a citron field, warm cream parallel curves, and a small red disc with a subtle
printed-paper texture. The cream Diffuse symbol and uppercase wordmark are
integrated into the generated artwork, using the user-supplied official SVG
as the reference. There is no separate text overlay, shadow, or profile image.
The mobile crop anchors left and bottom to keep the lockup visible. Opening
it slides the gallery upward as the grey page enters from below; returning to
the gallery reverses that movement. This route pair replaces the usual blur
with a 600ms vertical transition. Reduced motion and unsupported browsers use
ordinary navigation. The same transition and delayed BACK pill apply to `/e`.
If advance preparation is not finished, VIEW keeps the gallery visible while the
chosen responsive cover loads and decodes, then navigates with the slide. Show its busy state immediately. Respect
reduced motion; do not routinely skip cold-load animations or reveal an empty
cover. Unavailable artwork retains a last-resort ordinary-navigation fallback. Short landscape windows place the
gallery artwork beside its caption and reduce the VIEW gap so the pill stays visible.
The e gallery item links to `/e` with a matching VIEW pill. Its product page
uses the same charcoal canvas and cover geometry, with a textured cobalt banner,
a cream lower-right sweep, and the approved cream block e mark on the left.
The logo is baked into the artwork; narrow crops anchor left to preserve it.
BACK returns to `/products#e`, restoring the e gallery
position through a native fragment anchor. Wove's gallery link opens
`https://wovetui.com` in a new tab, including clicks in nearby empty space.
Its VIEW pill includes a custom northeast SVG arrow sized to the text's cap height,
with a stroke matching the bold lettering and the same 0.07em tracking after W.
The plain `#343434` grey placeholder at `/wove` remains available, with BACK
returning to `/products#wove`. Product subdomains redirect to these Aro pages.

e's cover leads into a 720px note beginning with “What is e?” It covers terminal
work, model choice, saved conversations, project customization, and programmatic
use. Match Diffuse's white text, heading sizes, paragraph spacing, temporary
native editing, undo behavior, and centered GITHUB pill. Keep the copy concrete;
do not promote archived experiments or imply package availability.
Inline commands and filenames use warm cream monospace text on a solid
dimmed `#101010` background without a border, with 4px corners and small internal padding.
Disable spellcheck on these code elements; prose in the editable note keeps spellcheck enabled.
Keep short commands together on one line.
One static cream-and-blue conversation tree extends beyond the reading column.
It shows an earlier message leading to two retained branches, with a separate
vertical composition on phones. Branching a conversation does not roll back
files; state that distinction in the prose.

Below the Diffuse cover, a 720px note column begins with “What is Diffuse?”
and a product note covering repository context, independent verification with
Codex and Claude Code, project review settings, automatic and requested reviews,
and self-hosting. Keep the copy grounded in the Diffuse repository's implemented
behavior, with no invented metrics or roadmap promises. A single centered black GITHUB pill
sits outside the editable surface so it navigates normally, matching the header
pills in size and typography.
Text matches the header pills (`#E9E9E9`) and uses a 32px bold heading
and 20px/30px body (28px and 18px/27px on phones). The title and body share
one native editable surface: visitors can type, delete, and undo with their
usual shortcuts. After native undo, collapse the restored selection to its end
so the caret remains without a highlighted passage. Edits stay in the current document only; refreshing restores
the authored content. There is no save action, storage, editor toolbar, or
instructional caption. The note has no editing outline; the text caret indicates
the insertion point. Header links retain their keyboard focus outlines.
On `/diffuse` and `/e`, text selection uses the browser's native highlight colors;
the site's custom selection rule does not apply to those editable notes.

Two static SVG figures break up the Diffuse note: a repository map places the
changed code in context, then a decision diagram shows independent verification
before publication. Thin cream/citron strokes and a muted red rejection path
sit directly on the page canvas. Figures extend to 1040px, beyond the 720px text
column; phones use 24px figure margins. Each figure has a separate mobile
composition and accessible description. The drawings are schematic, not metrics.
Figures are non-editable inside the editable note; surrounding text keeps its
native editing behavior. No animation, controls, cards, or instructional captions.

On `/diffuse`, a BACK pill is centered in the fixed header and links to
`/products`. On mobile it stays on the top row, sliding left only as far as needed to clear
expanded navigation by 4px, then returning to center when the menu closes.
The movement shares the menu's 220ms easing and is immediate with reduced motion.
When the expanded controls would crowd the wordmark, its full-size pill slides
left out of view and fades away, returning when the menu closes. The hidden mark
is inert. Measure the available room on resize; keep normal pill padding and
retain the mark wherever the controls fit. This also applies to narrow pages
without a Back link.
It shares the header's pill styling.
During entry from the gallery, BACK fades in over the final 120ms of the slide,
after VIEW passes the header. It appears immediately on direct loads and with
reduced motion.
On return, BACK stays visible for the first 180ms, then fades out over 120ms
as VIEW moves back past the header; it does not disappear on click.

## Writing and technical figures

Keep articles concise. Introduce the subject, show the relationship, then explain
what matters. Remove repeated explanations, rhetorical padding, and captions that
retell the preceding paragraph. Write like a colleague describing their work.
Do not add instructional subtext such as “Choose a stage. Interrupt the process.”
A figure needs labels for its subject, not a tutorial for operating the figure.

The approved constraint is **static diagrams, no video or live demonstrations**.
Use native SVG and HTML, rendered by Astro at build time. Do not add playback,
stage selectors, reset buttons, hydration, timers, or animated packets. Image
generation remains useful for editorial artwork, not precise technical diagrams.

The visual references are Periodic's
[Building Labs that Learn](https://periodic.com/news/building-labs-that-learn)
and [AI Infrastructure at Periodic](https://periodic.com/news/ai-infrastructure-at-periodic).
Inspect actual figures in context before working from these references. The
relevant qualities are fine linework, carefully spaced relationships, sparse
labels, and a wider figure canvas around the narrower reading column. Their
interactive behavior and company claims are not requirements for Aro.

Draw a relationship specific to the subject. Repeated generic file icons,
checkmarks, large blocks, and disconnected step cards do not explain a system.
Use the page background directly. A faint grid can support alignment; it should
recede behind the subject. Color identifies a file or state consistently. Use
restrained darker blue and rust strokes on the golden surface so thin lines
remain visible. Avoid decorative arrows, artificial grain, isometric diagram
cards, excessive borders, and ornamental UI.

Prefer short object/event labels. Omit a caption when the adjacent prose and
accessible description already explain the figure. If a qualifier is necessary,
keep it to one factual sentence. Do not shrink labels to fit a desktop drawing
on a phone: recompose the geometry and keep a clear reading order.

### Current save article

`SaveSequence.astro` draws the original file's lifetime and the temporary file's
replacement path. File synchronization, replacement, and directory synchronization
remain separate boundaries. Its mobile drawing flows vertically. The parallel
lines are schematic contents, not byte counts, timings, or measured throughput.

`SaveInterruption.astro` compares a partial direct overwrite with an intact
original when the writer uses a separate temporary file. Its outcome applies to
process termination during the write, before replacement. It does not model a
power failure. Both figures are static, with accessible descriptions; they have
no client scripts, controls, or video dependencies.

## Interaction and review

The shared header remains fixed and sharp during page transitions. The content
briefly blurs and fades; the outgoing snapshot stays opaque beneath the incoming
page so the crossfade never exposes a pale intermediate canvas. Reduced motion
disables that effect. A clicked home wordmark prepares the painting before
navigating, keeping the current page visible while it loads. Preserve visible
keyboard focus and the page-specific selection colors. Static article figures
must communicate the same information without motion or pointer interaction.

Inspect figures inside the actual article at desktop, 390px, and 320px widths.
Check label collisions, line contrast, reading order, and horizontal overflow.
Use meaningful accessible names; hide purely decorative geometry. Do not use
color as the only way to distinguish outcomes.

Keep technical claims honest. Retain source links and essential platform
assumptions. Distinguish a design analysis from measured results or implemented
product behavior. Do not invent benchmarks, measurements, or experiments to fill
a page. Report the checks actually performed.

## Where implementation guidance lives

- [Development](development.md) is canonical for authoring mechanics, including
  MDX, component and media integration, local commands, and browser checks.
- [Architecture](architecture.md) maps routes, layouts, components, and ownership.
- [Artwork](aro-artwork.md) records approved assets, provenance, crops, and wordmark
  maintenance. Do not regenerate art merely to change layout spacing.
- [Privacy policy](legal.md) governs policy claims; [Contact and email](contact.md)
  governs subscriptions and consent.

Keep this guide about visual intent and editorial contracts. Update it when an
approved design decision changes; keep technical procedures in their existing
guides rather than duplicating them here.
