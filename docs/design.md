# Design

This guide owns Aro's visual and editorial decisions and the behavior they protect.
Exact dimensions, breakpoints, and animation timings live in the owning components
and stylesheets. Preserve the established appearance; moving a value out of prose
does not authorize changing it. Editing steps are in [Contributing](contributing.md#change-an-interface),
and image preparation is in [Assets](assets.md).

## Content and interface restraint

Add supporting text only when it contributes information the reader needs. Prefer
improving a label or interaction before explaining it underneath. Do not add
subtitles, hints, badges, introductory paragraphs, or reassurance merely to complete
a familiar layout. Extra cards, panels, icons, and controls also need a purpose.

Write concrete product capabilities and outcomes. Keep availability limits and
development qualifiers. Avoid unsupported promises, generic praise, and exposing
implementation details that do not help someone understand or use the product.

| Proposed content                                                    | Decision                                                  |
| ------------------------------------------------------------------- | --------------------------------------------------------- |
| "Search products" followed by "Find the product you're looking for" | Omit the second sentence; it repeats the label.           |
| "Available to build from source"                                    | Keep when accurate; it changes installation expectations. |
| "Powerful tools for a seamless experience"                          | Replace with a specific capability, or omit.              |
| An error explaining what failed and how to retry                    | Keep; the reader needs a way forward.                     |

Supporting text is optional, not forbidden. Preserve accessible names, instructions
that prevent mistakes, meaningful state and error messages, legal information, and
useful product descriptions. Deliberate artwork and editorial expression are part
of Aro's identity; restraint does not require making every page plain or identical.
Judge additions in context rather than enforcing a word blacklist or a fixed
number of elements. Review new copy and UI against these rules before handing it off.

## Typography and header

Helvetica with system sans fallbacks is the reading face. Japanese and Arabic use
native system fonts and natural shaping; Arabic prose reads right to left. The Aro
Wordmark font belongs only to the logo and `/font`, preserving its proportions and
real weights. This separates the identity from text people need to read.

The fixed black capsule header stays compact, with visible keyboard focus and
expanded touch targets. The home wordmark is non-interactive; elsewhere it links
home. On phones, navigation moves as one row from the edge. Keep Back accessible
without squeezing navigation or shrinking the mark; hide and make the wordmark
inert only when measured space requires it. Closed navigation is inert. Escape,
outside clicks, and focus leaving the header close it. Reduced motion removes movement.

## Pages

Home uses a repeating painting, centered black heading capsule, and frosted grey
essay panel. Keep the compact bold text, paragraph indents, overlap, and alignment
with the opening A. Do not restore a drop cap, large prose, or sidebar. The painted
root canvas, transparent body, and cobalt fallback keep browser chrome from sampling
a pale band. Preserve safe areas, the stable mobile viewport, and no overscroll
bounce on Home; translated or enlarged text
must wrap and scroll naturally. Privacy and copyright stay in the footer flow,
without a language picker. Browser language detection owns entry to translations.

Software uses an orange `#f74d10` horizontal gallery, one product per viewport,
with generous space around black-ink artwork and bold captions.
The current minimal layout preview hides artwork and omits categories and
descriptions. Each product shows its bold name on the left and the VIEW pill on
the right of one row. Retain the artwork assets and catalog content for comparison.
Order the catalog
from agent workflows to development foundations; `src/content/products.ts` owns
the current sequence. Preserve free scrolling rather than snapping or automatic centering. Wheel,
drag, touch, and keyboard browse it; dragging must not activate a link. Empty-space
clicks open the nearest visible product. The URL fragment follows actual visibility
without adding history entries. Product Back links return to `/products#<id>` so
the corresponding product is visible, including after opening a product directly.
Short landscape screens place art beside readable
captions so VIEW remains reachable. External destinations use native links.

Ask, Diffuse, Search, Tap, and Aft use charcoal `#191919`, illustrated covers, editable notes, and
repository links. Ask explains delegation, access, parallel tasks, saved runs,
and setup with short command examples; Diffuse uses static review diagrams.
Search explains live retrieval, source reading, bounded evidence, site exploration,
and local or agent use, retaining its early-software qualifier.
Tap explains shared MCP access, discovery through two tools, paired remote hosting,
and installation, including the single-owner boundary.
Aft explains remote workspaces, tmux sessions, command execution, and port forwarding,
retaining its source-build availability and SSH prerequisites.
The 3:1 covers retain their minimum-height crop on narrow screens, anchored at
the bottom left to preserve their lockups. Editing a note is temporary; resource
links remain outside it.
Wove's local route is an unindexed placeholder while its gallery links externally.
Product pages stay noindex until explicitly approved.

Writing uses golden `#faae11`, regular-weight titles, readable prose, and figures
wider than the text column where needed. Preserve the hierarchy on phones instead
of shrinking the desktop composition. There is no introductory sidebar or footer.

Privacy uses cobalt, light bold type, a restrained reading column, and a contents
navigator beside the text on desktop and above it on mobile. Preserve section
anchors, reading ticks, link selection, and manual-scroll hash replacement without
adding browser history. It ends at Contact without legal appendices or a footer;
its content boundaries are in [Privacy](privacy.md). Utility pages use a paper
reading column beneath the shared header.

Font is a standalone paper or charcoal canvas without the capsule header or a home
link. The editor preserves original text while displaying stable substitutions of
the a, r, o shapes. The installable TTF download contains only A/R/O, their lowercase
aliases, and space, with real weights from 400–700. Long text wraps at
a readable minimum size and scrolls inside the editor. Canvas clicks focus it;
initial typing at the end replaces the default logo. Preserve native selection,
clipboard, composition, and undo. Keep the theme toggle, real weight range, direct
download, and combination-count caption. Controls are square, the weight track has
no visible thumb, and there is no typing hint. Keep keyboard focus visible on
controls without adding outlines to the specimen canvas.
On refresh, preload the specimen WOFF2 and fit the text with its loaded metrics
before revealing it. Resize callbacks must not fit against fallback metrics while
the font is pending. Keep controls visible, leave the no-JavaScript text readable,
and release the specimen after a font failure or a bounded loading deadline.

## Loading and navigation

Reveal a complete composition once its wordmark and visible artwork are ready.
Cached resources release before the render barrier opens; cold resources wait for
decoding. Preserve failed-resource recovery and a deadline so unavailable artwork
cannot hide the page permanently. Do not wait for offscreen figures or add delays.
Article markup remains inspectable, and pages stay visible without JavaScript.

The gallery loads artwork eagerly and prioritizes the selected product. Settled
selection, header hover/focus, and Back prepare likely destinations using the same
responsive sources the page will render. Keep one same-origin prerender hint with
prefetch fallback. Data Saver/2G skip speculation. Explicit clicks prepare required
artwork with a bounded wait; Escape, another choice, departure, and history changes
cancel pending navigation. Preserve native document navigation rather than adding
a client router.

Crossfades keep the outgoing page opaque beneath the incoming page to avoid pale
flashes. Header snapshots stay fixed. Product VIEW/BACK retain their vertical slide
and delayed Back appearance; cold visits should not routinely skip the animation.
Reduced motion removes movement while preserving readiness and usable navigation.

## Figures and browser support

Use static SVG/HTML figures for explanations. Show a specific relationship with
restrained color, concise labels, and a mobile composition, rather than adding
videos, playback controls, live demos, or repeated decorative diagrams. Do not
invent metrics or capabilities. Preserve accessible names and descriptions; meaning
must not depend only on color.

Home, essays, and Privacy retain article semantics; print produces continuous,
readable documents without fixed controls or clipped galleries. Safari decides
Reader availability; do not distort the composition to trigger it. Verify browser
chrome and Reader on a real device when affected. The [contributor checks](contributing.md#check-changes)
cover responsive layouts, keyboard, reduced motion, image failures, and history.
Keep screenshots and one-off measurements in reviews rather than this guide.

Desktop inputs (`hover: hover` and `pointer: fine`) suppress vertical overscroll
with `overscroll-behavior-y: none` on the document and body. This prevents edge
bounce and requests suppression of pull-to-refresh where the browser supports it;
it does not intercept wheel events or disable horizontal history gestures. Touch
devices retain their existing native behavior, including the painted Home exception.
Verify with a trackpad at both ends of a long page and with touch on a phone;
viewport width alone does not identify the input device. Safari gesture handling
still needs verification in Safari, not just an emulated mobile viewport.

Safari owns its toolbar appearance. Recent versions can sample the rendered page
instead of using `theme-color`; the site's surface colors are not a reliable
toolbar opt-out. Do not add invisible strips or change the page canvas to influence
browser chrome. To disable tinting locally on desktop, use Safari > Settings >
Tabs and turn off “Show color in tab bar.” See [Apple's setting](https://support.apple.com/guide/safari/customize-the-safari-window-ibrw1012/mac)
and [WebKit's description of tint sampling](https://bugs.webkit.org/show_bug.cgi?id=301756).
