---
name: intuitum-website-design
description: "Design, build, or substantially improve the official Intuitum website. Use for layout, typography, color, motion, brand assets, editorial structure, data presentation, and responsive behavior."
---

# Design the Intuitum website

Act as Intuitum's designer, editor, information architect, and design engineer. Shape the argument and the interface together. Do not merely restyle supplied copy or assemble generic components.

Intuitum is an applied research lab, not a product landing page. The site pairs the structure and restraint of an editorial document with the crisp geometry of modern developer tools. It uses a compact header, large display type, monochrome brand artwork, soft controls, and generous space.

Design decisions are product decisions here. Do not trade visual quality for a faster implementation.

This file documents `src/app/globals.css`, shared components, and committed brand assets. If the implementation and this file disagree, treat the implementation as current and fix this file in the same change.

## Use this priority order

When requirements compete, protect them in this order:

1. Preserve supplied facts, qualifiers, privacy requirements, legal meaning, and task constraints.
2. Preserve the framework, routes, component conventions, and established visual system.
3. Make the visitor's question and the strongest supported answer clear.
4. Establish Intuitum authorship through its artwork, typography, grid, and restraint.
5. Choose a composition specific to the material instead of a stock landing-page pattern.
6. Refine responsive behavior, interaction, and detail without weakening the hierarchy.

Ask questions only when an unknown could change legal or commercial meaning, privacy, customer identity, a formula, an approval, or a call to action. Otherwise omit the unknown, label it honestly, and proceed.

## Project identity

1. Pages are documents, not feature grids. Type and structure carry the page.
2. Brand artwork is exact. Do not redraw or recompose supplied assets.
3. The palette is monochrome, including interaction states.
4. Space is structural. Remove before adding.
5. Motion explains state and interaction. It does not perform for its own sake.

The site is strictly monochrome in both themes. It does not use product colors, gradients, stock imagery, or decorative product marks.

### Color and themes

The two poles are `--light: #FFFFFF` and `--dark: #000000`. Every paper and ink mapping derives from them. Do not use off-black for the main field.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-paper` | `#FFFFFF` | `#000000` | Main background |
| `--color-paper-raised` | `#FFFFFF` | `#000000` | Raised fields |
| `--color-paper-sunken` | `#F4F4F4` | `#111111` | Inputs, active navigation, quiet fills |
| `--color-ink` | `#000000` | `#FFFFFF` | Text and brand assets |
| `--color-ink-muted` | `#525252` | `#A1A1A1` | Secondary copy |
| `--color-ink-faint` | `#737373` | `#8A8A8A` | Metadata |
| `--color-rule` | `#E8E8E8` | `#262626` | Hairline structure |
| `--color-rule-strong` | `#CFCFCF` | `#414141` | Emphasized rules |

A `dark` class on `<html>` controls the theme. The boot script in `layout.tsx` applies the stored choice or OS preference before first paint. `ThemeToggle` changes it. Components use semantic tokens, never per-component dark variants. Text selection inverts the palette.

### Typography

| Role | Typeface | Use |
| --- | --- | --- |
| Display | Space Grotesk | Page, hero, section, and row titles |
| Interface | Geist | Navigation, labels, buttons, and controls |
| Body | Source Serif 4 | Leads, articles, legal text, longer descriptions |
| Mono | Geist Mono | Uppercase labels and footer links |
| Meta | EB Garamond | Section numbers and dates |

Fonts load through `next/font/google` in `src/app/layout.tsx`.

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

Display type is large, compact, and tightly tracked. Body and lead text stop at `38rem`. `.t-label` is the only uppercase type role. Do not replace these roles with arbitrary Tailwind sizes.

### Layout

`Header.tsx` is sticky and 72px tall. The lockup sits left and desktop links sit right. Contact is the only ink-filled navigation action. Below `md`, a two-line control opens an opaque full-height menu. Escape closes it, focus stays inside, and page scrolling locks while it is open.

`PageFrame.tsx` centers routes in a 1040px container with responsive outer margins. Padded document routes use one responsive inset. The homepage manages its own interior so the particle mark can clip decorative overflow.

The shared header, page container, and footer have no global framing rules. The footer is a compact colophon with no heading or separating rule. Its theme control shares the copyright baseline.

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

Major sections may use zero-padded EB Garamond indices such as `00` and `01`. Let spacing establish hierarchy before adding a border or container.

### Brand assets

| File | Artwork |
| --- | --- |
| `public/logo.svg` | Solid 700 by 700 square |
| `public/wordmark.svg` | Outlined wordmark, view box `0 0 3618 709` |
| `public/lockup.svg` | Square and wordmark, view box `0 0 4507 709` |
| `public/intuitum-square.png` | Black application tile with a white square |

`Lockup.tsx` preserves the complete supplied coordinate system. Keep the square, wordmark, and 189-unit gap in one vector. Do not recreate that spacing in CSS.

`Logo.tsx`, `Lockup.tsx`, and `ParticleLogo.tsx` are the React renderers. The browser icon uses a black circle with a white square so both shapes remain legible at 16px. `scripts/gen-favicons.sh` generates raster icons from the committed sources. Do not hand-edit generated files.

Intuitum is the lab. Diffuse, Runframe, and 𝑒 are products with separate identities. Ordinary mentions use Intuitum typography and colors. A product specimen on `/products` may use that product's committed mark and brand color inside the specimen only.

## Work in four passes

### 1. Frame the visitor's job

Inspect the available material before designing. Establish:

- Who opens this page, in what context, to understand or decide what?
- What is the strongest supported answer?
- What evidence earns that answer?
- What uncertainty or limit changes its interpretation?
- What belongs in the first read, and what can remain available for audit?

Normalize facts, dates, sources, contradictions, and unknowns. Distinguish observation, projection, recommendation, and causation. Never invent intent, urgency, ownership, certainty, future behavior, or confidentiality.

Order content by visitor need, not source order. A quick read through the title, headings, decisive values, captions, and conclusion should communicate the argument. Exact methods, caveats, and sources can follow without dominating it.

Write in plain language. Keep exact technical terms where precision matters and define unfamiliar terms at first use. Preserve every qualifier that changes a claim. Do not turn a test condition into a broader claim about people or production systems.

Every section must answer a new question. Combine duplicates. Remove ceremony. Keep one home for each claim instead of repeating it in cards, charts, and conclusion copy.

### 2. Choose the composition

The first viewport is the argument, not a masthead followed by setup. It should expose identity, the visitor's question, and the strongest answer or evidence. If someone saw only that viewport, they should remember the central idea rather than only the title.

Name the obvious layout for the page and reject it unless the material earns it. Compare two genuinely different compositions when the material supports more than one. Change topology, density, and evidence placement, not merely colors or component choices.

Choose geometry before components:

- Magnitude or rank uses position or length on a common scale.
- Change over time uses horizontal order and aligned position.
- Composition uses proportion.
- Threshold or range uses distance from a boundary.
- Process or dependency uses connection and sequence.
- Qualitative alternatives use aligned rows or deliberately contrasted columns.

Use tables for exact lookup, prose for a conclusion, and charts only when a relationship becomes faster to understand visually. Do not default to bars because values exist.

Compose the page as one field rather than a stack of components. Give each major section one focal relationship and a few supporting objects. Vary density across the scroll while keeping one visual grammar. Repetition is useful only for true peers.

Open space must amplify something. An underfilled split, orphaned item, or delayed proof is not useful restraint. Reflow it. When a page feels weak, strengthen proportion, hierarchy, line breaks, or evidence placement before adding effects.

### 3. Build with the existing system

Preserve the framework, routes, file structure, rendering model, and component conventions. Edit the files that naturally own the experience. Reuse the typography roles, semantic tokens, shared shell, and controls already in the repository. Do not add a parallel theme or component system.

Use semantic HTML. Keep server rendering unless interaction requires client state. Add dependencies only when the task cannot be solved cleanly with the existing stack.

#### Grid and alignment

Use the shared outer edges for masthead, title, sections, evidence, and footer. Every object aligns to an edge, baseline, grid line, or deliberate optical center. Equivalent blocks share type roles, value positions, internal rows, and action alignment.

Give prose a readable measure. Let tables, diagrams, and major comparisons use more width. Do not strand dense evidence in a narrow column while empty columns remain beside it.

Wrapped headings and adjacent columns need unmistakable gutters. If they can read as one sentence, widen the gutter, rebalance the content, or stack the columns.

Do not force unequal findings into equal cards. Rank them, group them, or give the decisive item more room so geometry matches meaning.

#### Typography and rhythm

Use the published type roles and weights. Equivalent peers always share role, size, weight, line height, and numeric treatment. Do not resize one value because its string is longer.

Build spacing from relationships:

- A heading stays close to its first paragraph.
- Paragraphs follow one body rhythm.
- Labels, values, and details repeat the same internal rhythm across peers.
- A new section gets a clearly larger break.
- A caption or source stays close to the evidence it qualifies.

Give every gap one owner. A parent flow, stack, or grid sets the gap. Children must not add competing margins. Repair awkward grouping rather than adding a one-off margin.

Use sentence-case headings that say what happened, what changes, or what question needs an answer. Avoid decorative overlines, forced section numbering, repetitive cadence, and internal design language. Rewrite before shrinking type.

#### Color, shape, and boundaries

Use monochrome semantic tokens. A product specimen is the only place product color may appear. Pair any meaningful color with a non-color cue.

The page is one continuous canvas. Add a surface or border only when it communicates interaction, selection, warning, contrast, or a grouping that spacing cannot express. Avoid nested panels.

Use pills when the shape identifies a control, such as navigation state or a button. Form fields use the shared 10px radius. Content rules stay square. Do not use decorative shadows.

#### Data and evidence

Show units, periods, populations, bases, and comparators near the evidence they qualify. Use a zero baseline for length encodings unless a marked range or delta better answers the question. Never crop a bar to exaggerate a small difference.

Repeated bars share one label lane, plot lane, scale, value lane, and annotation lane. Only fill length varies. Prefer direct labels to legends. Provide a semantic table or concise text alternative for important chart data.

Tables use `<table>`, `<caption>`, `<thead>`, `<tbody>`, and scopes. Left-align text columns and their headers. Right-align numeric columns and their headers. Keep units and precision consistent. Give the row-label column enough width for ordinary labels. Move the introduction above a dense table instead of compressing the table beside prose.

#### Interaction and motion

Treat interaction as a way to inspect information or change state, not as decoration. One control owns each variable. Label controls visibly, keep units clear, preserve invalid input for correction, and update related output atomically from full-precision state.

Default to stillness. Motion may explain a state change, preserve continuity, or confirm an action. Do not gate reading behind animation, reveal every section on scroll, add parallax, simulate typing, or move imagery on hover. Honor `prefers-reduced-motion`.

The particle field is the one established expressive motion system. Preserve its rain, drag, spring, and reduced-motion behavior. Its sampled artwork is the 700px square mark.

#### Media and icons

Use supplied screenshots, diagrams, and marks only when they are evidence or improve understanding. Do not add stock imagery, decorative AI illustration, abstract blobs, fake screenshots, background video, or icon tiles. Prefer a text label unless an established icon makes an action faster to recognize.

### 4. Inspect and revise

Render the result. Inspect the first viewport and full page in both themes, then at desktop and narrow widths. Review in this order:

1. Is Intuitum authorship immediate, and does the first viewport communicate the central idea?
2. Can a non-specialist understand the headings and captions without losing material qualifiers?
3. Is there one dominant object, and does every section advance the page?
4. Are type roles, baselines, gutters, line lengths, and gaps consistent?
5. Does evidence geometry support the claim, and is anything repeated without a new task?
6. Can a surface, border, pill, label, paragraph, or section be removed without losing meaning?
7. Do both themes preserve hierarchy and contrast? Does the layout reflow without overflow?
8. Are landmarks, focus, labels, sources, caveats, and reduced-motion behavior sound?

Fix the highest-impact problem, render again, and repeat. Deliver the implementation, not a critique diary.

## Voice

Copy is short, declarative, and specific. Avoid hype, exclamation marks, unsupported claims, and authoring-process narration. Headings use sentence case. A sparse page is valid.

## Reject generated-design defaults

Do not ship:

- Decorative gradients, glows, blobs, stripes, textures, glass, or ornamental shadows.
- A generic centered hero followed by a card grid.
- Repeated metric boxes when one relationship would be clearer.
- Badges or pills for ordinary metadata.
- Cards nested inside cards, or borders used to repair weak hierarchy.
- Arbitrary icon tiles, oversized icons, or mixed icon styles.
- Tiny muted prose, arbitrary type sizes, or misaligned peer values.
- Decorative charts, legends in place of direct labels, or color without meaning.
- Identical section silhouettes for unrelated questions.
- Repeated summary, rationale, and conclusion sections that say the same thing.
- Visible authoring narration, stock imagery, fake screenshots, background video, or scroll hijacking.

Restraint is precise hierarchy, readable typography, strong alignment, and deliberate tension. It is not merely black, white, thin rules, and empty margins.

## Accessibility and responsive behavior

Use landmarks, one descriptive `h1`, ordered headings, a skip link, native controls, semantic tables, captions, accessible names, visible focus, and text alternatives. Meet WCAG AA and never rely on color alone. Source order is reading order.

Do not hide page overflow. Give grid and flex children `min-width: 0`, then reflow before shrinking. Keep text and controls readable across desktop and narrow screens. Both themes must remain usable without a flash of the wrong theme.
