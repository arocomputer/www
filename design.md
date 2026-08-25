# Intuitum design system

Intuitum should read like a publication from a research institution, not a SaaS
landing page. It is editorial, restrained, and comfortable with empty space. When
in doubt, remove.

This file documents the system implemented in `src/app/globals.css` and the shared
components. If the implementation and this file disagree, treat the implementation
as current and fix this file in the same change.

## Principles

1. Pages are documents, not feature grids. Type and structure do most of the work.
2. Hairlines, numbered sections, and index-like navigation expose the page structure.
3. The palette is achromatic except for one interaction color.
4. Monospaced labels and metadata add a quiet engineering texture.
5. Avoid trends that date quickly, including glass effects, decorative gradients,
   large shadows, and animation without a functional purpose.

The result should feel deliberate rather than decorated: a white page, good type,
graphite ink, one blue, and a lot of air.

## Color

The site is light-only. `color-scheme: light` prevents the operating system from
restyling controls, scrollbars, and autofill against a page with no dark palette.
The adaptive SVG favicon is the sole exception. It changes the mark for contrast
with browser chrome, not the site theme.

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | `#FAFAFA` | Page background |
| `--color-paper-raised` | `#FFFFFF` | Raised surfaces and code blocks |
| `--color-paper-sunken` | `#F1F1F1` | Inputs, wells, and hovered rows |
| `--color-ink` | `#242424` | Primary text and the mark |
| `--color-ink-muted` | `#5A5A5A` | Secondary text |
| `--color-ink-faint` | `#737373` | Metadata and disabled text |
| `--color-rule` | `#E6E6E6` | Hairline borders |
| `--color-rule-strong` | `#D2D2D2` | Emphasized borders |
| `--color-accent` | `#1E4FD8` | Links and active states |
| `--color-accent-soft` | `#5077E8` | Secondary accent states |

Use the accent once per view when possible. The mark stays `--color-ink`. Prefer
borders to shadows, and keep every neutral achromatic. All text tokens meet WCAG AA
on `--color-paper`.

## Typography

Sans headings over serif body copy distinguish the site from a standard product
landing page.

| Role | Typeface | Use |
| --- | --- | --- |
| Sans | Geist | Headlines, navigation, and controls |
| Serif | Source Serif 4 | Body copy and leads |
| Mono | Geist Mono | Labels and footer index links |
| Meta | EB Garamond | Section numbers and dates only |

All fonts load through `next/font/google` in `src/app/layout.tsx`.

| Class | Size | Face | Weight | Use |
| --- | --- | --- | --- | --- |
| `.t-page` | `clamp(2rem, 3.2vw, 2.625rem)` | Sans | 400 | Inner page title |
| `.t-h1` | `clamp(1.75rem, 2.6vw, 2.25rem)` | Sans | 400 | One main statement per page |
| `.t-h2` | `clamp(1.125rem, 1.35vw, 1.25rem)` | Sans | 400 | Section title |
| `.t-row-title` | `1.0625rem` | Sans | 500 | Ruled index row |
| `.t-h3` | `1rem` | Sans | 500 | Subsection title |
| `.t-lead` | `clamp(1rem, 1.05vw, 1.0625rem)` | Serif | 400 | Introductory paragraph |
| `.t-body` | `0.9375rem` | Serif | 400 | Body copy |
| `.t-nav` | `0.9375rem` | Sans | 400 | Navigation and controls |
| `.t-meta` | `0.875rem` | Meta | 400 | Indices and dates |
| `.t-label` | `0.75rem` | Mono | 500 | Uppercase label |

Body and lead text stop at `38rem`. `.t-label` is the only uppercase role. Do not
replace these roles with arbitrary Tailwind font sizes.

## Layout

The desktop shell is 1288px wide: a 232px sidebar, an 824px content frame, and a
matching 232px right margin. Centering the shell keeps the frame rules balanced in
the viewport. Below `lg`, the sidebar becomes a sticky top bar and full-screen menu.

`PageFrame` owns the 824px inner column and its vertical hairlines. Padded prose
routes use its standard responsive inset. The homepage uses the unpadded variant so
the particle mark can control its own clipping.

The footer sits outside the shell. Its top rule runs across the viewport and closes
the frame. `overscroll-behavior-y: none` prevents rubber-band scrolling from exposing
the top ends of the vertical rules.

Main layout tokens:

| Token | Value |
| --- | --- |
| `--shell-w` | `1288px` |
| `--sidebar-w` | `232px` |
| `--page-margin` | `clamp(20px, 5vw, 64px)` |
| `--nav-pad` | `clamp(24px, 2.5vw, 44px)` |
| `--section-y` | `clamp(56px, 7vw, 88px)` |
| `--gutter` | `24px` |

Major sections use zero-padded EB Garamond indices such as `00` and `01`. Keep the
index in a 5rem gutter and let whitespace separate sections before adding boxes.

## Shape and motion

The default radius is 2px. Rules are square. Cards should be rare, flat, and bordered.
Reserve shadows for elements that physically float, such as a menu or popover.

Motion explains a state change. Hovers take 120 to 150ms, standard transitions take
240ms, and a section reveal may take 480ms. Do not add loops, parallax, or scroll
hijacking. `prefers-reduced-motion: reduce` must leave every feature usable and quiet.

## Brand assets

The mark has three overlapping arcs in a `0 0 797 791` view box. Its path data lives
in six source files that must stay aligned:

| File | Purpose |
| --- | --- |
| `src/components/Logo.tsx` | Reusable current-color mark |
| `src/components/Lockup.tsx` | Mark and outlined wordmark |
| `src/components/ParticleLogo.tsx` | Canvas sampler path data |
| `src/app/icon.svg` | Adaptive, transparent tab icon |
| `scripts/apple-icon.svg` | Opaque iOS touch icon source |
| `public/logo.svg` | Public standalone asset |

Keep the arcs as three paths. Combining them allows SVG winding rules to cut holes
where they overlap. In the lockup, match the mark's width to the previous mark and
preserve the optical gap to the wordmark.

`src/app/favicon.ico` and `src/app/apple-icon.png` are generated files. Run
`scripts/gen-favicons.sh` after changing either icon source. It requires
`rsvg-convert` and ImageMagick.

The tab icon fills its transparent box and changes from ink to paper under
`prefers-color-scheme: dark`. The site itself remains light-only. The Apple icon
keeps an opaque tile because iOS composites transparent touch icons onto black.

## Components

- Navigation uses muted links, ink on hover, and accent for the active route.
- The footer reads as a compact colophon. It has no section headings.
- Buttons are hairline-bordered and near-square. A hover may fill with accent.
- Text links use a 1px underline and change to accent on hover.
- Prefer ruled rows to cards.
- `LegalDocument.tsx` keeps every legal route typographically identical.
- Code blocks use Geist Mono, `--color-paper-raised`, and a hairline border.

## Voice

Copy is short, declarative, and specific. Avoid hype words, exclamation marks, and
claims the page cannot support. Headings use sentence case. Labels may use uppercase.
A sparse page is valid.

## Brand separation

Intuitum is the lab. Diffuse and Solo are products with separate identities. Do not
bring product colors, marks, or typefaces into this site. Name products in Intuitum's
type and palette, then link to their own sites when those exist.

Diffuse's dark-only acid accent fails on light surfaces and has no place in this
palette. Product identity stays outside `intuitum.xyz`.

## Things that do not belong

- A site dark theme or theme toggle
- Tinted greys or a second accent color
- An accent-colored logo
- Rounded card grids and decorative shadows
- Stock AI imagery, background video, or scroll hijacking
- Hype copy and exclamation marks
- Pure black body text or system-default typography
