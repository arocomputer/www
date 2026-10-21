# Design

This is the current visual and interaction contract for aro.computer. Source code
owns implementation details; PR descriptions own historical audit results. Preserve
these decisions when reorganizing code. Asset sources are described in [Assets](assets.md).

## Typography and header

Body text uses Helvetica, Helvetica Neue, and Arial fallbacks for Latin text.
Japanese and Arabic homepages use native system sans fonts, natural letter spacing,
and script-appropriate line height; Arabic prose reads right to left. The custom Aro
Wordmark font belongs to the logo and its `/font` specimen; preserve its proportions
and use real weights. Do not apply it to navigation or article text.

The black capsule header is fixed 6px from the top and 12px from each side, plus
device safe areas. Pills are 24px high with 4px gaps; the wordmark pill is 60px wide.
Navigation uses 9px bold uppercase Helvetica. The home wordmark is non-interactive;
elsewhere it links home. Preserve visible keyboard focus and the expanded touch targets.

At widths up to 640px, the right toggle is a 32 × 24px pill with a heavy filled
left chevron matching the wordmark. Navigation slides as one row from that edge
in 220ms, without fading individual links. Closing reverses the motion. Back stays
centered on the top row, shifting left only enough to clear the open menu. Hide
and make the wordmark inert only when measured space requires it; restore it on
close. Never squeeze link padding or shrink the mark. Escape, outside clicks, and
focus leaving the header close the menu; closed links are inert. Reduced motion
removes these animations.

## Pages

Home uses the repeating painting, a centered black heading capsule, and a frosted
grey essay panel. The heading is 9px bold; prose is 11px bold with 1.5 line height,
paragraph indents, and 0.8em gaps. Panel tint is 75% grey over a 22.8px blur with
45% saturation; its lower corners have 12px radii. The heading/panel width and
70.83px mirrored inset align with the opening A. Keep their overlap and centered
alignment. Do not restore the old drop cap, large prose, or sidebar.

Paint the root canvas and keep the body transparent. The solid fallback is cobalt
`#0239d2`, so browser chrome does not sample a paper-colored band. Use
`viewport-fit=cover`, safe-area spacing, and no vertical overscroll bounce on Home.
Desktop uses at least 100dvh. Mobile uses 100svh with 44px plus safe-area top spacing;
Privacy and copyright share a flow row, with a 16px minimum gap and 12px plus
safe-area bottom spacing. The homepage detects browser language on entry, with no language control in the footer. Translated headlines and navigation may wrap; never clip translated text
to preserve a fixed height. Preserve natural scrolling for short screens or enlarged
text. Safari browser chrome must be checked on a real device.

Software is an orange `#f74d10` horizontal gallery ordered Diffuse, e, Wove. Each
product occupies one viewport, with artwork up to 340px, bold captions, and wide
space. Preserve free scrolling: no snapping, automatic centering, or vertical
scrolling. Wheel, drag, touch, and keyboard browse it. Clicking empty gallery space
opens the nearest product; dragging must not activate links. The fragment follows
the actual visible product via history replacement. Wove opens its external site.
Keep development qualifiers and the short-landscape artwork/caption arrangement.

Diffuse and e use charcoal `#191919`, their illustrated covers, editable product
notes, static diagrams, and repository links. Browser edits are temporary. Covers
retain their 3:1 aspect ratio and minimum-height crop on narrow screens. Wove's
local route remains an unindexed placeholder; product subdomains still redirect
to their local product routes. Product pages stay noindex until explicitly approved.

Writing uses golden `#faae11`, regular-weight titles, 720px prose, and wider figures.
Body text is 20px/32px desktop and 18px/28.8px mobile. Titles may extend to 940px,
figures to 1120px. No introductory sidebar or footer. Native MDX frontmatter drives
the index, article metadata, and sitemap; there is no parallel article catalog.

Privacy uses cobalt, light bold Helvetica, 16px/24px prose, and a 600px reading
column. A sticky contents navigator sits beside it on desktop and above it on
mobile. Preserve section anchors, the continuous reading ticks, explicit-link
selection, and manual-scroll hash replacement without adding history entries.
There are no legal appendices or footer. Policy ownership is in [Privacy](privacy.md).
Utility pages use a restrained paper reading column beneath the shared header.

Font is a standalone paper or charcoal canvas without the capsule header. Its
editor preserves arbitrary text, displaying characters as stable substitutions
of the a, r, o shapes. The downloaded font uses the same mapping. It fits the available
space using the font's real advances; long text wraps at a readable minimum size
and scrolls within the editor. Canvas clicks focus the editor, initial typing at
the end replaces the default logo, and editing retains native navigation,
selection, clipboard, composition, and undo. Keep the light/dark toggle, 400–700 weight
slider, and direct WOFF2 download accessible on phones and by keyboard. A small
uppercase caption is centered at the top, with the number of independently mapped
characters as a superscript exponent on 3. There is no typing hint or home link.
Controls have square corners; the weight track has no visible thumb. Keep the
specimen free of focus outlines while retaining keyboard focus on the controls.
Its textured favicon uses the light canvas and ink colors in either theme.

## Loading and navigation

Reveal a complete composition when its wordmark and visible artwork are ready.
At the end of parsing, cached resources release synchronously before the render
barrier opens; cold resources wait for decoding. Keep the early inline gate and
its inline CSS, the end-of-content signal, failed-resource recovery, and the
20-second deadline. Do not add artificial delays or wait for offscreen figures.
Article markup stays inspectable by reading tools; JavaScript-disabled pages remain visible.

Gallery artwork is eager, with high fetch priority on the selected product and
low priority elsewhere. A settled selection prepares its destination after 200ms;
header hover/focus and product Back also prepare likely navigation. One same-origin
prerender hint is active at a time, with HTML prefetch fallback. Data Saver/2G skip
speculation. Explicit clicks still decode the required artwork, with an eight-second
escape for unavailable resources. Escape, another choice, departure, and history
changes cancel pending navigation. Keep native document navigation, not a client router.

During ordinary crossfades, the outgoing snapshot stays opaque beneath the incoming
page, avoiding a pale flash. Header snapshots stay fixed. Product VIEW/BACK retains
its vertical slide and delayed Back appearance; cold visits should not routinely
skip the animation. Reduced motion disables movement while preserving readiness.

## Figures and browser support

Use static SVG/HTML diagrams, not videos, playback controls, or live demonstrations.
Figures explain specific relationships with fine lines, restrained color, concise
labels, and mobile compositions rather than shrunken desktop text. Do not invent
metrics, product capabilities, or generic repeated decorative diagrams. Keep
accessible names and descriptions; meaning must not depend only on color.

Home, essays, and Privacy expose article semantics. Reader availability remains
a Safari decision; do not distort the composition to satisfy heuristics. Print
styles produce readable continuous documents without fixed controls or clipped
galleries. Test keyboard, reduced motion, image failures, phone/landscape layouts,
and Back/Forward for affected interactions. Keep historical measurements in PRs,
not appended to this contract.
