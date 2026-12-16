# Design

Aro's pages share one surface: a dark ink background (or a light one, by choice),
an italic serif for statements, an upright serif for reading, tracked mono caps
for actions, and a few small drawn marks. Within that, each page is free to take
the shape that suits it. The Software page reads like a list, an essay like an
essay, and the Privacy policy like a document.

This guide describes the direction and the thinking behind it. It's a starting
point, not a rulebook. Try things, look at the result in a browser, and keep what
reads well. If a page is better for breaking a habit described here, break it and
update this guide. Exact values live in the stylesheets; treat them as the current
state, not requirements. Editing steps are in
[Contributing](contributing.md#change-an-interface).

## Character

- **Quiet first.** Space does most of the work. The homepage is one statement,
  one product, and a few links.
- **One family, different rooms.** Pages share the header, type, and marks, then
  differ in layout. Giving a page its own shape is encouraged.
- **Our own marks.** The seal (an A and an O inside a dial), the five marks along
  the bottom, and the hand-drawn squiggle are Aro's. Draw new ones rather than
  borrowing another company's.
- **One colour.** Pages are ink plus Aro's orange (`--accent`) for the
  squiggle, product icons, and what changed in figures.
- **The squiggle is a highlight.** Use it for the one place on a page that matters
  most, such as the headline link on Home or the current section in the header.
  If it appears everywhere it stops meaning anything.

## Building blocks

| Piece        | Where                         | Notes                                                                                       |
| ------------ | ----------------------------- | ------------------------------------------------------------------------------------------- |
| Surface      | `src/styles/ink.css`          | Colours, type, mono actions (`.mono-link`, `.button-link`), `.squiggle`, theme switch.      |
| Homepage     | `Home.astro`, `home.css`      | Seal, headline, Ask, links, marks.                                                          |
| Page frame   | `Page.astro`, `page.css`      | Theme switch, small seal, section links, `main`, marks.                                     |
| Shared parts | `page.css`                    | `.page-title`, `.section-title`, `.intro`, `.label`, `.rows`, `.prose`, `.action`, figures. |
| Product page | `ProductPage.astro`           | Icon, name, and description from the catalog, then the page's prose.                        |
| Marks        | `Emblem.astro`, `Marks.astro` | The seal and the five animated marks.                                                       |

Page-specific layout belongs in that page's `<style>`; move something into
`page.css` once a second page wants it.

**Theme.** Dark is the default. The theme switch saves `light` or `dark` in
`localStorage` (a preference, not an identifier), and `BaseLayout` restores it
before first paint.

**Translations.** Japanese and Arabic use their native system faces. English-only
pieces inside translated pages, such as the seal and the marks, keep `lang="en"`.

## Words on the page

Say specific things. A label that explains itself beats a label plus a hint, and
a concrete capability beats a general promise. Only name software people can find
on Aro's GitHub. Keep the qualifiers that change what someone can expect, error
messages that offer a way forward, and anything legally required.

None of this means pages must be sparse. Editorial voice and personality are part
of Aro; the aim is that each addition says something.

## Motion, loading, and browsers

- Navigation is native: links load documents, and a cross-document view
  transition (`@view-transition`) softens the change where browsers support it.
- Motion stays small: the seal's ring drifts, and the marks move on their own or
  on hover. `prefers-reduced-motion` turns all of it off, including the view
  transition. Pages read fully without JavaScript.
- Keep a visible focus style, accessible names for icon-only controls, and real
  text rather than text in images.
- Print hides the header, theme switch, and marks and prints black on white.
- Check Safari's toolbar tint and Reader on a real device when they matter;
  Chromium can't stand in for Safari.

Figures that explain something work best as static SVG or HTML in ink, with the
accent for what changed, short mono labels, a phone layout, and an accessible
description. Don't invent metrics.
