# Intuitum design system

This document tracks the tokens and components implemented in `src/app/globals.css`.
If the CSS and this file disagree, update this file.

## Direction

Intuitum is an applied research lab, not a product landing page. The site keeps its
existing document structure and restrained copy. The visual treatment borrows the useful
parts of modern developer-tool sites: a compact top navigation, large geometric titles,
crisp monochrome assets, soft interface shapes, and generous space.

The site remains light-only. It does not use product colors, product marks, gradients,
stock imagery, or a dark theme.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | `#FFFFFF` | Main background |
| `--color-paper-raised` | `#FFFFFF` | Cards and raised fields |
| `--color-paper-sunken` | `#F4F4F4` | Inputs, active nav items, quiet fills |
| `--color-ink` | `#000000` | Titles, text, and supplied brand assets |
| `--color-ink-muted` | `#525252` | Secondary copy |
| `--color-ink-faint` | `#737373` | Metadata |
| `--color-rule` | `#E8E8E8` | Hairline structure |
| `--color-rule-strong` | `#CFCFCF` | Focused or emphasized rules |
| `--color-accent` | `#2457E6` | Links and active states |
| `--color-accent-soft` | `#5278EC` | Secondary accent states |

The new logo artwork uses pure black, so `--color-ink` does too. Blue remains an
interaction color. The Intuitum mark is never blue.

## Typography

| Role | Typeface | Use |
| --- | --- | --- |
| Display | Space Grotesk | Page titles, hero titles, section titles, row titles |
| Interface | Geist | Navigation, form labels, buttons, UI copy |
| Body | Source Serif 4 | Leads, articles, legal text, longer descriptions |
| Mono | Geist Mono | Labels and footer index links |
| Meta | EB Garamond | Section numbers and dates |

Display type is deliberately larger and tighter than body text:

- `.t-page`: `clamp(2.75rem, 5vw, 4.5rem)`, weight 500, line height 0.98
- `.t-h1`: `clamp(2.75rem, 5.8vw, 5rem)`, weight 500, line height 0.98
- `.t-h2`: `clamp(1.35rem, 2vw, 1.75rem)`, weight 500
- `.t-row-title`: `1.125rem`, weight 500
- `.t-lead`: `clamp(1.05rem, 1.35vw, 1.1875rem)`, Source Serif 4
- `.t-body`: `0.9375rem`, Source Serif 4
- `.t-nav`: `0.9375rem`, Geist
- `.t-meta`: `0.875rem`, EB Garamond
- `.t-label`: `0.75rem`, Geist Mono, uppercase

## Layout

`Header.tsx` replaces the old desktop sidebar and mobile-only top bar. It is sticky,
72px tall, and uses the supplied lockup at the left. Desktop links sit at the right.
Contact is the one dark navigation action. Below `md`, a two-line menu button opens an
opaque full-height menu. Escape closes it, focus stays within it, and page scrolling is
locked while it is open.

`PageFrame.tsx` centers every route inside a 1040px container with responsive outer margins.
The shared header, page container, and footer have no framing rules. Padded routes use
responsive horizontal and vertical spacing. Homepage copy and route content stay unchanged.

The footer remains full width and uses a smaller version of the supplied lockup. Its legal
index stays compact and monospaced, with no rule separating it from the page.

Main layout tokens:

- `--shell-w: 1288px`
- `--page-margin: clamp(20px, 5vw, 64px)`
- `--nav-pad: clamp(24px, 2.5vw, 44px)`
- `--section-y: clamp(64px, 8vw, 104px)`
- `--radius: 10px`

## Brand assets

The supplied artwork in `/Users/fschr/Documents/Design/Intuitum/intuitum` is the source:

- `logos/Logo.svg`: solid 700 by 700 square
- `logos/Wordmark.svg`: outlined wordmark, viewBox `0 0 3618 709`
- `logos/Lockup.svg`: square and wordmark, viewBox `0 0 4507 709`
- `applications/Square@github.png`: black application tile with a white square

The lockup component uses the complete supplied SVG coordinate system. The square,
wordmark, and their 189-unit gap are not recomposed in CSS.

Repository copies:

| File | Purpose |
| --- | --- |
| `src/components/Logo.tsx` | Current-color square for React layouts |
| `src/components/Lockup.tsx` | Exact current-color lockup for header and footer |
| `src/components/ParticleLogo.tsx` | Interactive particle sampling of the square mark |
| `public/logo.svg` | Original standalone logo |
| `public/wordmark.svg` | Original standalone wordmark |
| `public/lockup.svg` | Original standalone lockup |
| `public/intuitum-square.png` | Original application tile |

The favicon is a black circle with a white square. This is intentionally different from
the standalone square mark. Both shapes resolve at 16px. `src/app/icon.svg` is the SVG
source, while `scripts/apple-icon.svg` supplies an opaque iOS version.
`./scripts/gen-favicons.sh` generates `src/app/favicon.ico` and
`src/app/apple-icon.png` with ImageMagick.

## Shape and motion

The interface uses rounded pills only where the shape communicates a control, such as
navigation state and buttons. Form fields use the shared 10px radius. Content-specific
rules remain square, but the global page frame does not draw horizontal or vertical lines.

The particle field keeps its existing rain, drag, spring, and reduced-motion behavior.
Only its sampled artwork changed from the old arc mark to the new square. All motion must
continue to honor `prefers-reduced-motion: reduce`.

## Brand separation

Intuitum is the lab. Diffuse and Solo keep their own identities. Mentions of either product
on this site use Intuitum typography and colors. Do not import a product palette, mark, or
typeface into `intuitum.xyz`.
