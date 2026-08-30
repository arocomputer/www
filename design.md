# Intuitum design system

Intuitum is an applied research lab, not a product landing page. The site pairs the
structure and restraint of an editorial document with the crisp geometry of modern
developer tools. It uses a compact header, large display type, monochrome brand
artwork, soft controls, and generous space.

Design decisions are product decisions here. Do not trade visual quality for a faster
implementation.

This file documents `src/app/globals.css`, the shared components, and the committed
brand assets. If the implementation and this file disagree, treat the implementation
as current and fix this file in the same change.

## Principles

1. Pages are documents, not feature grids. Type and structure carry the page.
2. The brand artwork is exact. Do not redraw or recompose supplied assets.
3. The palette is monochrome, including every interaction state.
4. Space is structural. Add less before adding more.
5. Motion explains state and interaction. It does not perform for its own sake.

The site is light-only. It does not use product colors, product marks, gradients,
stock imagery, or a dark theme.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | `#FFFFFF` | Main background |
| `--color-paper-raised` | `#FFFFFF` | Cards and raised fields |
| `--color-paper-sunken` | `#F4F4F4` | Inputs, active navigation, and quiet fills |
| `--color-ink` | `#000000` | Text and supplied brand assets |
| `--color-ink-muted` | `#525252` | Secondary copy |
| `--color-ink-faint` | `#737373` | Metadata |
| `--color-rule` | `#E8E8E8` | Hairline structure |
| `--color-rule-strong` | `#CFCFCF` | Emphasized rules |

The supplied logo uses pure black, so `--color-ink` does too. Interactions use black,
white, and the neutral tokens above. Text selection inverts the palette — a black
highlight with white text — instead of the browser's default blue.

## Typography

| Role | Typeface | Use |
| --- | --- | --- |
| Display | Space Grotesk | Page, hero, section, and row titles |
| Interface | Geist | Navigation, labels, buttons, and controls |
| Body | Source Serif 4 | Leads, articles, legal text, and longer descriptions |
| Mono | Geist Mono | Uppercase labels and footer links |
| Meta | EB Garamond | Section numbers and dates |

All fonts load through `next/font/google` in `src/app/layout.tsx`.

| Class | Size | Weight | Use |
| --- | --- | --- | --- |
| `.t-page` | `clamp(2.75rem, 5vw, 4.5rem)` | 500 | Inner page title |
| `.t-h1` | `clamp(2.75rem, 5.8vw, 5rem)` | 500 | Main page statement |
| `.t-h2` | `clamp(1.35rem, 2vw, 1.75rem)` | 500 | Section title |
| `.t-h3` | `1.0625rem` | 500 | Subsection title |
| `.t-row-title` | `1.125rem` | 500 | Index row title |
| `.t-lead` | `clamp(1.05rem, 1.35vw, 1.1875rem)` | 400 | Introductory copy |
| `.t-body` | `0.9375rem` | 400 | Body copy |
| `.t-nav` | `0.9375rem` | 400 | Navigation and controls |
| `.t-meta` | `0.875rem` | 400 | Indices and dates |
| `.t-label` | `0.75rem` | 500 | Uppercase label |

Display type is large, compact, and tightly tracked. Body and lead text stop at
`38rem`. `.t-label` is the only uppercase type role. Do not replace these roles with
arbitrary Tailwind font sizes.

## Layout

`Header.tsx` is sticky and 72px tall. The supplied lockup sits on the left and desktop
links sit on the right. Contact is the only dark navigation action. Below `md`, a
two-line control opens an opaque full-height menu. Escape closes it, focus stays inside,
and page scrolling locks while it is open.

`PageFrame.tsx` centers routes in a 1040px container with responsive outer margins.
Padded document routes use a consistent responsive inset. The homepage manages its own
interior so the particle mark can clip its decorative overflow.

The shared header, page container, and footer have no global framing rules. The footer
uses a smaller lockup and a compact monospaced legal index. It has no separating rule.

| Token | Value |
| --- | --- |
| `--shell-w` | `1288px` |
| `--page-margin` | `clamp(20px, 5vw, 64px)` |
| `--page-content-x` | `clamp(24px, 5vw, 64px)` |
| `--page-content-y` | `clamp(72px, 10vw, 136px)` |
| `--nav-pad` | `clamp(24px, 2.5vw, 44px)` |
| `--section-y` | `clamp(64px, 8vw, 104px)` |
| `--gutter` | `24px` |
| `--radius` | `10px` |

Major sections may use zero-padded EB Garamond indices such as `00` and `01`. Let
spacing establish hierarchy before adding a border or container.

## Brand assets

The committed originals are:

| File | Artwork |
| --- | --- |
| `public/logo.svg` | Solid 700 by 700 square |
| `public/wordmark.svg` | Outlined wordmark, view box `0 0 3618 709` |
| `public/lockup.svg` | Square and wordmark, view box `0 0 4507 709` |
| `public/intuitum-square.png` | Black application tile with a white square |

`Lockup.tsx` preserves the complete supplied coordinate system. Keep the square,
wordmark, and 189-unit gap in the same vector. Do not recreate the spacing in CSS.

Repository renderers:

| File | Purpose |
| --- | --- |
| `src/components/Logo.tsx` | Current-color square for React layouts |
| `src/components/Lockup.tsx` | Exact current-color lockup for header and footer |
| `src/components/ParticleLogo.tsx` | Particle sampling of the square mark |
| `src/app/icon.svg` | Browser icon source |
| `scripts/apple-icon.svg` | Opaque iOS icon source |

The favicon intentionally differs from the standalone mark. A black circle with a white
square keeps both shapes legible at 16px. `scripts/gen-favicons.sh` generates
`src/app/favicon.ico` and `src/app/apple-icon.png` with ImageMagick. Do not hand-edit the
generated files.

## Shape and motion

Use pills where the shape identifies a control, such as navigation state and buttons.
Form fields use the shared 10px radius. Content rules stay square. Avoid decorative
shadows and rounded card grids.

The particle field retains its rain, drag, spring, and reduced-motion behavior. Its
sampled artwork is the 700px square mark. Every interaction must honor
`prefers-reduced-motion: reduce`.

## Components

- The header uses paper, ink, and one dark Contact action.
- Active desktop navigation uses `--color-paper-sunken`.
- The footer reads as a compact colophon and has no headings.
- The products index presents each product as a split editorial specimen. A specimen
  may use the product's committed mark and brand color; everything around it stays in
  Intuitum's system.
- Text links use underlines, neutral contrast, or opacity for interaction.
- Prefer open layouts and ruled rows to cards.
- `LegalDocument.tsx` keeps every legal route typographically consistent.
- Code blocks use Geist Mono, `--color-paper-raised`, and a hairline border.

## Voice

Copy is short, declarative, and specific. Avoid hype words, exclamation marks, and
claims the page cannot support. Headings use sentence case. A sparse page is valid.

## Brand separation

Intuitum is the lab. Diffuse, Runframe, and 𝑒 are products with separate identities.
Mentions of these products use Intuitum typography and colors. Product specimens on
`/products` may additionally use each product's committed mark and brand color.

## Things that do not belong

- A dark theme or theme toggle
- Product colors or an accent color
- A colored logo
- Generic SaaS card grids
- Decorative gradients and shadows
- Stock AI imagery, background video, or scroll hijacking
- Hype copy and exclamation marks
