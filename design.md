# Intuitum — Design System

The visual language for **Intuitum**, the parent company behind **Solo** (the AI IDE)
and related software. This is the system, not the site: tokens, type, and component
principles that every page is built from.

> **North star.** Intuitum should read like a *publication from a research institution*,
> not a SaaS landing page. Editorial, architectural, unhurried. The design recedes so the
> ideas carry. When in doubt, remove.

This document tracks what is actually implemented in `src/app/globals.css`. If the two
disagree, the CSS is right and this file is stale — fix it.

---

## 1. Principles

1. **Editorial, not promotional.** Pages are documents — essays, indexes, manifestos —
   not feature grids. Type and structure do the work that gradients and screenshots do
   elsewhere.
2. **Architectural structure.** Numbered sections (`00 / 01 / 02`), visible hairline grid,
   index-like navigation. The skeleton is part of the aesthetic.
3. **Restraint as signal.** A monochrome page-and-graphite foundation with **one** accent,
   used rarely. Confidence is shown by what we leave out.
4. **Engineering texture.** Monospaced labels, indices, and metadata nod to the substance
   underneath — this is the company that builds the tools.
5. **Timelessness over trend.** No glassmorphism, no neon gradients, no drop-shadow soup,
   no dark-mode-by-default cliché. It should look correct in five years.

**The difference, stated plainly:** most AI companies ship a dark, animated, accent-soaked
hero. Intuitum ships a white page, real typography, and quiet authority.

---

## 2. Color — "Page & Graphite"

The foundation is a printed page: a clean off-white sheet, graphite ink. Neutrals are
**achromatic** — no warm cast, no cool cast — so the single blue is the only hue on
screen and always reads as deliberate.

**The system is light-only.** There is no dark theme, no `light-dark()` token pairing, no
`prefers-color-scheme` inversion and no theme control. `color-scheme` is pinned to `light`
so native form controls, scrollbars and autofill can't be restyled by an OS dark setting
against a page that has no dark palette.

| Token            | Hex       | Role                                        | Contrast on `--paper` |
| ---------------- | --------- | ------------------------------------------- | --------------------- |
| `--paper`        | `#FAFAFA` | Page background — white, but not a headlight | —                    |
| `--paper-raised` | `#FFFFFF` | Raised surfaces, cards, code blocks          | —                    |
| `--paper-sunken` | `#F1F1F1` | Insets, wells, hovered rows, inputs          | —                    |
| `--ink`          | `#242424` | Primary text — the mark's own black          | 14.9:1                |
| `--ink-muted`    | `#5A5A5A` | Secondary text, captions                     | 6.6:1                 |
| `--ink-faint`    | `#737373` | Tertiary, metadata, disabled                 | 4.5:1                 |
| `--rule`         | `#E6E6E6` | Hairline borders, dividers                   | —                     |
| `--rule-strong`  | `#D2D2D2` | Emphasized rules, table heads                | —                     |
| `--accent`       | `#1E4FD8` | The single signal — a deep royal blue        | 6.4:1                 |
| `--accent-soft`  | `#5077E8` | Accent on darker surfaces, secondary states  | —                     |

`--ink` is `#242424` on purpose: it is the exact black of the Intuitum mark, so type and
logo are the same value rather than two nearly-identical blacks.

### Rules of use

- **One accent, rarely.** `--accent` appears on link hover, a single active state, or one
  deliberate mark per view — never as a button fill across the page, never decoratively.
  If two accents are competing on screen, one is wrong.
- **The mark is never the accent.** The logo renders in `--ink`. The blue is for
  interaction, not identity.
- **Borders before shadows.** Separation is achieved with `--rule` hairlines, not elevation.
- **Neutrals stay neutral.** No tinted greys — all three channels are equal. If a grey has
  a hue, it's wrong.
- **Contrast:** every text token clears WCAG AA (≥ 4.5:1) on `--paper`, including
  `--ink-faint`, so metadata is legible rather than decorative. Paper-on-accent
  (`--paper` text on an `--accent` fill) is 6.4:1 and also clears AA.

---

## 3. Typography

Four faces, each with a job. Sans headings over serif body is the signature — it inverts
the usual editorial pairing and is what makes the pages read as documents rather than posts.

| Role      | Typeface           | Job                                                          |
| --------- | ------------------ | ------------------------------------------------------------ |
| **Sans**  | **Geist**          | Headlines, UI, navigation — clean, modern, neutral substance |
| **Serif** | **Source Serif 4** | Body copy, leads — literary and precise (variable weight)    |
| **Mono**  | **Geist Mono**     | Labels, uppercase eyebrows, footer index links               |
| **Meta**  | **EB Garamond**    | Section indices and metadata *only* — `01`, dates            |

Fallbacks: Geist → `system-ui, sans-serif`; Source Serif 4 → `Georgia, serif`; Geist Mono →
`ui-monospace, "SF Mono", monospace`; EB Garamond → `Georgia, serif`. All four load via
`next/font/google` (self-hosted, no layout shift) — see `src/app/layout.tsx`.

### Scale

Implemented as the `.t-*` classes in `globals.css`, not Tailwind size utilities. Sized to
match Cognition's desktop scale: hero ~36px, section ~20px, body 15px.

| Class          | Size                              | Face     | Weight | Tracking | Use                          |
| -------------- | --------------------------------- | -------- | ------ | -------- | ---------------------------- |
| `.t-page`      | `clamp(2rem, 3.2vw, 2.625rem)`    | Sans     | 400    | -0.025em | Index / legal page title     |
| `.t-h1`        | `clamp(1.75rem, 2.6vw, 2.25rem)`  | Sans     | 400    | -0.02em  | Hero statement (one/page)    |
| `.t-h2`        | `clamp(1.125rem, 1.35vw, 1.25rem)`| Sans     | 400    | -0.015em | Section title                |
| `.t-row-title` | `1.0625rem`                       | Sans     | 500    | -0.01em  | Row heading in ruled indexes |
| `.t-h3`        | `1rem`                            | Sans     | 500    | -0.01em  | Subsection                   |
| `.t-lead`      | `clamp(1rem, 1.05vw, 1.0625rem)`  | Serif    | 400    | 0        | Standfirst / intro paragraph |
| `.t-body`      | `0.9375rem` (15px)                | Serif    | 400    | 0        | Body copy                    |
| `.t-nav`       | `0.9375rem` (15px)                | Sans     | 400    | -0.01em  | Nav links, buttons, chips    |
| `.t-meta`      | `0.875rem` (14px)                 | Garamond | 400    | 0.01em   | Indices, dates — `--ink-faint` |
| `.t-label`     | `0.75rem` (12px)                  | Mono     | 500    | 0.08em   | Uppercase eyebrows           |

- **Line-height:** headlines `1.08–1.25`; lead `1.55`; body `1.6`; labels `1.2`.
- **Measure:** body and lead capped at `38rem`. Long lines are an editorial sin.
- **`.t-label` is the only uppercase** in the system, letter-spaced `0.08em`.

---

## 4. Spacing & Layout

### The shell (implemented — don't drift from it)

`--shell-w: 1288px` = sidebar `232` + content frame `824` + a matching `232` right margin.
Centering that shell puts the content frame's vertical rules an equal distance from both
viewport edges, with the nav floating in the left margin. The nav is anchored at
`calc(35vh - 7.5rem)` — raised above center — and has no panel and no border.

Below `lg`, the sidebar becomes a sticky top bar with the mark centered, plus a drawer.

The footer sits **outside** the centered shell so its top rule runs edge-to-edge and
terminates the page's vertical frame rules. `overscroll-behavior-y: none` on `html` stops
rubber-banding from exposing the top ends of those rules.

`PageFrame` wraps inner pages with the frame + padding; the homepage uses the unpadded
variant because it manages its own interior (the mark's particle bleed needs
`overflow-clip` at the section, not the prose clip).

### Other layout tokens

`--page-margin: clamp(20px, 5vw, 64px)` · `--nav-pad: clamp(24px, 2.5vw, 44px)` ·
`--section-y: clamp(56px, 7vw, 88px)` · `--gutter: 24px`.

Section rhythm is **generous**. Whitespace is structural, not leftover.

### The numbered-section pattern (signature)

Every major section is introduced by an index in the left gutter (`Section.tsx`):

```
┌───────────────────────────────────────────────
│                                              ← --rule hairline frame, full height
│  01     Intuitum builds software that reasons.   ← Garamond index · Geist h1
│         …
```

Index numbers are zero-padded (`00`, `01`), Garamond, `--ink-faint`, in a `5rem` column.
The hairline frame around the content column is the load-bearing structural element
across the whole site.

---

## 5. Shape, Borders, Elevation

- **Radius:** near-square. `--radius: 2px` for inputs/chips/buttons; `0` for rules and
  full-bleed blocks. No pills, no big rounded cards — print is crisp.
- **Borders:** `1px solid --rule` is the default separator. `--rule-strong` for emphasis.
- **Elevation:** essentially flat. Shadows are forbidden as decoration. The *only*
  sanctioned shadow is a whisper on a genuinely floating element (menu/popover):
  `0 1px 2px rgba(36,36,36,.06), 0 8px 24px rgba(36,36,36,.08)`.

---

## 6. Motion

Quiet and slow. Motion clarifies; it never performs.

- **Durations:** `120–150ms` (hover) · `240ms` (default, drawer) · `480ms` (section reveals).
- **Easing:** `--ease: cubic-bezier(0.4, 0, 0.2, 1)` · `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`.
- **Reveals:** opacity 0→1 with an 8–16px upward translate, staggered ~60ms. Once, on
  enter — no looping, no parallax, no scroll-jacking.
- **Always** honor `prefers-reduced-motion: reduce` — `globals.css` collapses all animation
  and transition durations globally, and `ParticleLogo` skips its canvas entirely and
  renders the static mark instead.

---

## 7. The mark

Three interlocking arcs, viewBox `0 0 797 791` (near-square). It appears in **five** places,
all of which must be updated together:

| File | What it holds |
| --- | --- |
| `src/components/Logo.tsx` | Inline SVG, `currentColor` — the mark on its own |
| `src/components/Lockup.tsx` | Mark + wordmark logotype; the mark is composed in via a `<g transform>` |
| `src/components/ParticleLogo.tsx` | Path data for the canvas sampler |
| `src/app/icon.svg` | Tab favicon **source of truth** — bare mark, no tile, adaptive |
| `scripts/apple-icon.svg` | iOS touch-icon source — opaque squircle tile + mark |
| `public/logo.svg` | Standalone static asset |

- The three arcs **overlap**. Keep them as three separate `<path>` elements — merging them
  into one `d` lets the winding rules cancel the shared regions and punch holes.
- The mark renders in `--ink`, always. Never accent-colored, never gradient-filled.
- **Rasters are generated, not hand-edited.** `src/app/favicon.ico` and
  `src/app/apple-icon.png` are built by `scripts/gen-favicons.sh` (needs `rsvg-convert`
  + ImageMagick). Re-run it whenever the icon changes.
- **The tab favicon has no tile.** `icon.svg` is the bare mark on transparency, filling
  ~97% of its box. This is a legibility decision before an aesthetic one: inside the old
  squircle the mark sat at `0.45` scale — about 70% fill — so a 16px favicon spent only
  ~11px on a form with three interlocking arcs and a center void. Removing the tile buys
  roughly **1.4× linear resolution** and the arcs resolve instead of mudding together.
- **With no tile, the mark itself inverts.** A `<style>` block in `icon.svg` flips it to
  `--paper` under `prefers-color-scheme: dark`; without that it would vanish into
  whichever chrome matches it. The `fill` presentation attribute duplicates the
  light-chrome case as a fallback for renderers that ignore CSS in SVG — notably
  `rsvg-convert`, which is why the generated `favicon.ico` comes out ink-on-transparent.
  A static ICO can't adapt; browsers that want the dark variant use `icon.svg`.
- **The iOS touch icon is the exception and keeps its tile.** iOS composites transparency
  onto **black**, so `apple-icon.png` must be opaque — it builds from
  `scripts/apple-icon.svg`, not `icon.svg`. It also can't adapt: iOS rasterises it once
  and draws it over the wallpaper, so it stays ink-on-paper. This is the one place the
  rounded square survives.
- In the **lockup**, the mark is scaled to the width the previous mark occupied and
  centered on the wordmark's optical axis. Matching width rather than height is deliberate:
  the arcs are a solid form where the old mark was an outline, so height-matching would
  overpower the wordmark and close the gap to the "I".

---

## 8. Components (principles + specs)

- **Navigation.** Text-only links in the left margin, mark on top. Active page renders in
  `--accent`; everything else is `--ink-muted` and hovers to `--ink`. Exactly one bordered
  button (the product link) — no filled CTA.
- **Footer.** Full-bleed top rule, lockup left, legal/security index right in mono, quiet
  copyright baseline. No headings — it reads as a colophon.
- **Buttons.** Hairline-bordered ghost (`--rule-strong`, `--radius`), text `--ink`. Hover →
  `--accent` fill with `--paper` text. Never gradient, never glossy.
- **Links.** `--ink` with a `1px --ink` bottom border; hover swaps both to `--accent`.
  Footer index links instead mirror `::selection` exactly — accent background, paper text,
  no radius, no transition — so they snap like a real drag-selection.
- **Eyebrow / label.** Mono uppercase `.t-label`, `--ink-faint`, often paired with an index.
- **Rule / divider.** `1px --rule`. The site's primary structural device.
- **Cards.** Avoid where possible; prefer ruled rows/lists. When needed: `--paper-raised`,
  `1px --rule`, `--radius`, no shadow.
- **Legal documents.** `LegalDocument.tsx` — one shared shell so `/terms`, `/privacy`,
  `/dpa`, `/security` and friends stay typographically identical.
- **Code / technical blocks.** `--paper-raised`, Geist Mono, hairline border. A nod to
  Solo; use real, legible code, never lorem.

---

## 9. Voice & copy texture

Design and copy are one system here.

- **Declarative and essayistic.** Short, certain sentences. "Intuitum builds software that
  reasons." Not "Supercharge your workflow with AI."
- **No hype lexicon.** Avoid *revolutionary, seamless, unleash, supercharge, magic, 10x*.
- **Sentence case** for headlines; `.t-label` is the only uppercase.
- **Numbers and dates as artifacts:** `EST. 2026`, `01`, `v0.1` — treated as texture.
- **Let silence speak.** A page can be one sentence and a hairline. That's allowed; often best.

---

## 10. Brand architecture — Intuitum is not its products

**Intuitum is the lab. Diffuse and Solo are products, and they carry their own
identities.** The model is Cognition → Devin: the parent establishes the research, the
product stands on its own brand. This site is the *lab's* site.

That means the separation is deliberate, not an inconsistency waiting to be tidied up:

- **This system does not absorb product palettes, marks, or type.** Diffuse's palette is
  dark-only and built on an acid yellow-green (`#EAFF49`) that its own token file
  documents as failing on light surfaces — `acidOnWhite: 1.11:1`. It is *correct* for
  Diffuse and unusable here. Do not import it, do not "align" the two, and do not accent
  a Diffuse mention in a product colour.
- **Products are named in prose, in our voice and our palette.** A Diffuse mention on
  this site is set in Geist and `--ink` like any other text.
- **Linking out is the boundary.** If a product gets a site, we link to it; we don't
  restyle a page to match it. Anything living under `intuitum.xyz` reads as Intuitum.
- Naming more than one product is fine — Diffuse and Solo coexist. Neither replaced the
  other, and the legal pages define the Services by name for both.

---

## 11. Anti-patterns (to keep the difference)

- ❌ A dark theme. There isn't one — don't reintroduce `light-dark()` tokens, a
  `prefers-color-scheme` block, or a theme toggle without a design decision behind it.
- ❌ Tinted greys. Neutrals are achromatic; a "slightly warm" grey breaks the system.
- ❌ Filled accent buttons everywhere; a second accent color; an accent-colored logo.
- ❌ Rounded "SaaS card" grids with drop shadows.
- ❌ Stock 3D/abstract AI imagery, looping background video, scroll-jacking.
- ❌ Hype copy and exclamation marks.
- ❌ Pure `#000` text, or system-default Times/Arial.
- ✅ A clean white page, real type, hairline structure, graphite ink, one blue, a lot of air.
