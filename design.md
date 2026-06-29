# Intuitum — Design System

The visual language for **Intuitum**, the parent company behind **Solo** (the AI IDE)
and related software. This is the system, not the site: tokens, type, and component
principles that every page is built from.

> **North star.** Intuitum should read like a *publication from a research institution*,
> not a SaaS landing page. Editorial, architectural, unhurried. The design recedes so the
> ideas carry. When in doubt, remove.

---

## 1. Principles

1. **Editorial, not promotional.** Pages are documents — essays, indexes, manifestos —
   not feature grids. Type and structure do the work that gradients and screenshots do
   elsewhere.
2. **Architectural structure.** Numbered sections (`00 / 01 / 02`), visible hairline grid,
   index-like navigation. The skeleton is part of the aesthetic.
3. **Restraint as signal.** A monochrome paper-and-ink foundation with **one** accent,
   used rarely. Confidence is shown by what we leave out.
4. **Engineering texture.** Monospaced labels, indices, and metadata nod to the substance
   underneath — this is the company that builds the tools.
5. **Timelessness over trend.** No glassmorphism, no neon gradients, no drop-shadow soup,
   no dark-mode-by-default cliché. It should look correct in five years.

**The difference, stated plainly:** most AI companies ship a dark, animated, accent-soaked
hero. Intuitum ships warm paper, real typography, and quiet authority.

---

## 2. Color — "Paper & Ink"

Warm, never stark. The foundation is a printed page: bone-white paper, warm-black ink.
Light is the **primary** theme; dark is an *inversion* reserved for deliberate moments
(footer, a single "systems" section), not the default.

### Light (primary)

| Token              | Hex       | Role                                            |
| ------------------ | --------- | ----------------------------------------------- |
| `--paper`          | `#F5F2EC` | Page background (warm bone)                     |
| `--paper-raised`   | `#FBFAF6` | Raised surfaces, cards, code blocks             |
| `--paper-sunken`   | `#EEEAE1` | Insets, wells, hovered rows                     |
| `--ink`            | `#1C1A17` | Primary text (warm near-black)                  |
| `--ink-muted`      | `#6E6A62` | Secondary text, captions                        |
| `--ink-faint`      | `#9C978D` | Tertiary, metadata, disabled                    |
| `--rule`           | `#E2DDD2` | Hairline borders, dividers                      |
| `--rule-strong`    | `#CFC9BC` | Emphasized rules, table heads                   |
| `--accent`         | `#B54A2E` | The single signal — ember/sienna                |
| `--accent-soft`    | `#C9745A` | Accent hover / on darker surfaces               |

### Dark (inversion — use sparingly)

| Token            | Hex       | Role                          |
| ---------------- | --------- | ----------------------------- |
| `--paper`        | `#17150F` | Inverted background           |
| `--paper-raised` | `#201D16` | Raised on dark                |
| `--ink`          | `#ECE7DC` | Primary text on dark          |
| `--ink-muted`    | `#A39E92` | Secondary on dark             |
| `--rule`         | `#2C2823` | Hairlines on dark             |
| `--accent`       | `#D2674A` | Brighter ember for contrast   |

### Rules of use

- **One accent, rarely.** `--accent` appears on link hover, a single active state, or one
  deliberate mark per view — never as a button fill across the page, never decoratively.
  If two accents are competing on screen, one is wrong.
- **Borders before shadows.** Separation is achieved with `--rule` hairlines, not elevation.
- **No pure black or pure white.** Everything is warmed toward the paper.
- **Contrast:** body text (`--ink` on `--paper`) must clear WCAG AA (≥ 4.5:1); `--ink-muted`
  is for ≥ 16px only.

---

## 3. Typography

Three voices, each with a job. This trio *is* the brand.

| Role        | Typeface          | Job                                                              |
| ----------- | ----------------- | --------------------------------------------------------------- |
| **Display** | **Fraunces**      | Headlines, pull quotes — editorial gravitas, old-style serif    |
| **Sans**    | **Geist**         | Body, UI, navigation — clean, modern, neutral substance         |
| **Mono**    | **Geist Mono**    | Labels, section indices, metadata, code — engineering texture   |

Fallbacks: Fraunces → `Spectral, Georgia, serif`; Geist → `system-ui, sans-serif`;
Geist Mono → `ui-monospace, "SF Mono", monospace`. All three load via `next/font`
(self-hosted, no layout shift) — see §9.

### Scale (fluid, `clamp()`)

A modular scale (~1.25). Sizes interpolate between mobile and desktop.

| Token            | clamp(min, fluid, max)             | Face    | Weight | Tracking | Use                          |
| ---------------- | ---------------------------------- | ------- | ------ | -------- | ---------------------------- |
| `--text-display` | `clamp(2.75rem, 6vw, 5rem)`        | Display | 380    | -0.02em  | Hero statement (one/page)    |
| `--text-h1`      | `clamp(2.25rem, 4vw, 3.5rem)`      | Display | 400    | -0.015em | Page title                   |
| `--text-h2`      | `clamp(1.6rem, 2.4vw, 2.25rem)`    | Display | 400    | -0.01em  | Section title                |
| `--text-h3`      | `clamp(1.25rem, 1.6vw, 1.5rem)`    | Sans    | 560    | -0.01em  | Subsection                   |
| `--text-lead`    | `clamp(1.15rem, 1.4vw, 1.375rem)`  | Sans    | 400    | 0        | Standfirst / intro paragraph |
| `--text-body`    | `1.0625rem` (17px)                 | Sans    | 400    | 0        | Body copy                    |
| `--text-small`   | `0.9375rem` (15px)                 | Sans    | 400    | 0        | Secondary, captions          |
| `--text-label`   | `0.75rem` (12px)                   | Mono    | 500    | 0.08em   | Eyebrows, indices, metadata  |

- **Line-height:** display/headlines `1.05–1.15`; body `1.6`; labels `1.2`.
- **Measure:** body capped at **66ch**; lead at **54ch**. Long lines are an editorial sin.
- **Mono labels are UPPERCASE**, letter-spaced `0.08em` — the recurring texture (eyebrows,
  `01`, `EST. 2026`, nav meta). Fraunces optical sizing: use `opsz` high (`opsz 144`) for
  display, lower for smaller serif text.

---

## 4. Spacing & Layout

### Spacing scale (4px base)

`--space-1: 4px` · `2: 8` · `3: 12` · `4: 16` · `6: 24` · `8: 32` · `12: 48` · `16: 64`
· `24: 96` · `32: 128` · `48: 192`. Section rhythm is **generous** — vertical gaps between
major sections use `--space-32`/`--space-48`. Whitespace is structural, not leftover.

### Grid

- **12-column**, `--gutter: 24px`, max content width `--measure-max: 1200px`, page side
  margins `clamp(20px, 6vw, 88px)`.
- A subtle baseline/column grid may show as hairlines at section boundaries — embrace the
  blueprint quality rather than hiding it.

### The numbered-section pattern (signature)

Every major section is introduced by a mono index + hairline:

```
┌───────────────────────────────────────────────
│ 01 — RESEARCH                          ← mono label, --ink-faint
├───────────────────────────────────────────────  ← --rule hairline, full width
│
│  We build software that reasons.        ← Fraunces h2
│  …
```

Index numbers are zero-padded (`00`, `01`), mono, `--ink-faint`. The full-bleed hairline
under the label is the load-bearing structural element across the whole site.

---

## 5. Shape, Borders, Elevation

- **Radius:** near-square. `--radius: 3px` for inputs/cards; `0` for rules and full-bleed
  blocks. No pills, no big rounded cards — print is crisp.
- **Borders:** `1px solid --rule` is the default separator. `--rule-strong` for emphasis.
- **Elevation:** essentially flat. Shadows are forbidden as decoration. The *only* sanctioned
  shadow is a whisper on a genuinely floating element (menu/popover):
  `0 1px 2px rgba(28,26,23,.06), 0 8px 24px rgba(28,26,23,.08)`.

---

## 6. Motion

Quiet and slow. Motion clarifies; it never performs.

- **Durations:** `--dur-fast: 120ms` (hover) · `--dur: 240ms` (default) · `--dur-slow: 480ms`
  (section reveals).
- **Easing:** `--ease: cubic-bezier(0.2, 0, 0, 1)` (standard) · `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`.
- **Reveals:** opacity 0→1 with a 8–16px upward translate, staggered ~60ms. Once, on enter —
  no looping, no parallax, no scroll-jacking.
- **Always** honor `@media (prefers-reduced-motion: reduce)` — drop transforms, keep instant.

---

## 7. Components (principles + specs)

Specs describe intent; build them later. All inherit the foundations above.

- **Navigation.** Top bar, hairline underneath, mostly text. Wordmark left (Fraunces or a
  custom mark), mono meta + links right. No filled CTA button in the nav — a text link with
  hover underline. Sticky allowed; it stays a thin rule, never a floating capsule.
- **Buttons.**
  - *Primary:* `--ink` fill, `--paper` text, `3px` radius, generous padding (`12px 20px`),
    no shadow. Hover → `--accent` fill. Used at most once per view.
  - *Secondary:* text + `1px --ink` underline-on-hover, or a hairline-bordered ghost button.
  - Never gradient, never glossy, never more than one primary on screen.
- **Links.** `--ink`, underline appears/thickens on hover; or `--accent` on hover. Inline
  links in prose are underlined by default.
- **Eyebrow / label.** Mono uppercase, `--text-label`, `--ink-faint`, often paired with an
  index number. The connective tissue of the whole system.
- **Rule / divider.** `1px --rule`, full-bleed at section breaks. The site's primary
  structural device — use liberally and precisely.
- **Cards.** Avoid where possible; prefer ruled rows/lists. When needed: `--paper-raised`,
  `1px --rule`, `--radius`, no shadow. Content-first, chrome-light.
- **Lists & indexes.** Ruled rows with mono index on the left, sans content, `--ink-faint`
  metadata right-aligned — like a table of contents or a research index.
- **Code / technical blocks.** `--paper-raised`, Geist Mono, hairline border. A nod to Solo;
  use real, legible code, never lorem.

---

## 8. Voice & copy texture

Design and copy are one system here.

- **Declarative and essayistic.** Short, certain sentences. "We build software that reasons."
  Not "Supercharge your workflow with AI."
- **No hype lexicon.** Avoid *revolutionary, seamless, unleash, supercharge, magic, 10x*.
- **Sentence case** for headlines; mono labels are the only uppercase.
- **Numbers and dates as artifacts:** `EST. 2026`, `01`, `v0.1` — set in mono, treated as
  texture.
- **Let silence speak.** A page can be one sentence and a hairline. That's allowed; often best.

---

## 9. Implementation reference (Tailwind v4 + next/font)

Tokens are the source of truth. This repo uses **Tailwind v4** (CSS-first `@theme`) — drop
the values in when the site is built. Included here so the system is unambiguous, *not* as
the site itself.

**`globals.css` (sketch):**

```css
@import "tailwindcss";

@theme {
  --color-paper: #F5F2EC;
  --color-paper-raised: #FBFAF6;
  --color-paper-sunken: #EEEAE1;
  --color-ink: #1C1A17;
  --color-ink-muted: #6E6A62;
  --color-ink-faint: #9C978D;
  --color-rule: #E2DDD2;
  --color-rule-strong: #CFC9BC;
  --color-accent: #B54A2E;
  --color-accent-soft: #C9745A;

  --font-display: var(--font-fraunces), Spectral, Georgia, serif;
  --font-sans: var(--font-geist), system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, "SF Mono", monospace;

  --radius: 3px;
  --ease: cubic-bezier(0.2, 0, 0, 1);
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}

:root { --measure-max: 1200px; --gutter: 24px; }

@media (prefers-color-scheme: dark) {
  /* opt-in only on inverted sections; not a global default */
}
```

**Fonts (`layout.tsx`):**

```ts
import { Fraunces, Geist, Geist_Mono } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-fraunces" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
// apply `${fraunces.variable} ${geist.variable} ${geistMono.variable}` on <html>
```

---

## 10. Anti-patterns (to keep the difference)

- ❌ Dark-mode-by-default hero with a glowing gradient.
- ❌ Filled accent buttons everywhere; multiple competing accent colors.
- ❌ Rounded "SaaS card" grids with drop shadows.
- ❌ Stock 3D/abstract AI imagery, looping background video, scroll-jacking.
- ❌ Hype copy and exclamation marks.
- ❌ Pure `#000` / `#FFF`, cold grays, or system-default Times/Arial.
- ✅ Warm paper, real type, hairline structure, mono indices, one ember accent, a lot of air.
```
