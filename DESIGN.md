---
name: intuitum-website-design
description: "Visual rules for Intuitum's compact, light-only editorial website."
---

# Design the Intuitum website

These rules apply to the lab's `src/app/(lab)` routes. e has an independent
root layout and visual identity; see [e-site.md](docs/e-site.md).

Intuitum is an applied research lab behind Diffuse, Runframe, and 𝑒. The site
follows the compact editorial layout of [Silicon Mania](https://www.siliconmania.tv/),
with Intuitum's content, selection color, and font choice. The background is
Pierre Computer Company's gray, sampled from [pierre.computer](https://pierre.computer/).

The reference supplies the column proportions, small mark and navigation,
body-sized headings, paragraph spacing, paired directory rows, entrance timing,
and editorial rhythm. The contact page follows [Fischer Hunt's contact flow](https://fschrhunt.com/contact),
including its choice of paths and editable email sheet, aligned to Intuitum's left column.
Neither reference supplies Intuitum's company claims, portraits, or videos.

This file documents `src/app/(lab)/globals.css` and the shared components. Keep it
aligned with the implementation.

## Layout

- `.site-shell` is a 480px outer column, including 40px horizontal padding. The
  desktop text measure is 400px, with its left edge 40px from the viewport.
- The column stays pinned left at desktop widths. Below 640px it centers within
  the viewport with 24px horizontal padding and 32px vertical padding.
- The shell has a minimum height of one dynamic viewport. Copyright sits at the
  foot of short pages, while longer pages scroll naturally. Contact instead fills
  the visible viewport, uses the same left-aligned 480px outer column and
  horizontal padding, hides the footer, and scrolls its conversation above the
  composer. Its desktop top and bottom padding are 40px and 22px. Below 640px
  it uses 24px horizontal and 32px top padding. The header mark shares the same
  top alignment as the other pages. The review sheet also aligns left.
- The homepage header has the Intuitum squircle in a 40px link target and
  products and contact links. On mobile the target is 48px and navigation sits
  below the mark with a 16px gap. Inner pages use a 40px target and one back link.
  The back link uses Fischer's curved return arrow at 14px, beside the label.
  Contact keeps its header in one row at every width, with a 40px height and
  48px gap below it on desktop, 28px on mobile.
  The homepage's `#writings` section contains only the heading "Our Writing"
  and post links, with a 12px gap and no introductory paragraph. Individual
  posts live at `/writings/[slug]` and use only the shared header back link.
  There is no separate index page. `/blog` and `/writings` redirect to the home
  section; former `/blog/[slug]` links redirect to their matching writings.
- Other pages begin 48px below the header. There is no sticky header or menu
  overlay.
- The homepage introduces the lab with "we build tools for the age of AI, in
  the open." Only "open" is underlined and linked to `https://github.com/intuitums`.
  One supporting paragraph describes the research focus, not a product list.
- The homepage introduction has 12px paragraph gaps. Its first section follows
  by 28px; subsequent sections follow by 52px. Headings stay 12px from their
  opening paragraph. Lists and supporting paragraphs follow by 28px.
- Homepage paragraphs use justified text, as in the reference. Long-form
  articles, legal prose, and forms stay left-aligned.
- `.document-flow` uses 28px gaps and 48px between adjacent document sections.
- Product and writing rows align their name left and their description or date
  right. Homepage rows have 4px gaps, without extra vertical padding. The product
  list follows its heading by 12px with no introductory sentence. Rows have no
  borders, cards, brackets, or visible URLs.
- The footer is one row, with copyright on the left and a single "Legal" link
  on the right, aligned to the content column. It keeps at least 40px separation
  from the content. Contact still hides the footer.
- `/legal` groups the seven existing footer destinations under "Using our services",
  "Privacy and data", and "Security". Each plain link has one short description
  beneath it. Groups are 32px apart, with 12px from heading to list and between
  entries. The existing policy and security pages keep their original URLs.

Use semantic HTML. Prose and long links wrap; fixed-width source transcripts
have their own horizontal scroller. Never conceal page overflow to fix a
layout problem.

## Color and interaction

The site remains light-only. There is no dark class mapping, theme script,
localStorage preference, or theme control. Native controls and viewport
metadata stay light regardless of OS preference.

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | `#F7F7F8` | Pierre's background gray, used for page and fields |
| `--color-paper-raised` | `#F7F7F8` | Neutral field alias |
| `--color-paper-sunken` | `#EEEEEE` | Quiet neutral fill when needed |
| `--color-ink` | `#000000` | Primary text and sent chat bubbles |
| `--color-on-ink` | `#FFFFFF` | Text on black chat bubbles and send control |
| `--color-bubble` | `#E9E9EB` | Incoming chat bubbles and reply field |
| `--color-ink-muted` | `#525252` | Metadata and secondary text |
| `--color-ink-faint` | `#6B6B6B` | Dimmed hover text and source comments |
| `--color-highlight` | `#E29749` | Text selection and homepage directory-detail hover |
| `--color-rule` | `#DDDDDD` | Quiet neutral rules when needed |
| `--color-rule-strong` | `#8A8A8A` | Neutral form field rules |

Selection uses orange with black text. Hovering a homepage product row turns
only its description orange; hovering a writing row turns only its date orange.
Product names and writing titles stay `--color-ink-muted`. Other links and
enabled buttons dim to `--color-ink-faint` on hover, without a box,
background change, or movement. Links start at `--color-ink-muted`, darker
than the reference's grey to retain readable contrast on our paper. The circular
chat send control dims through opacity without changing its fill. Keyboard focus
normally retains a visible outline. The contact composer has no focus ring;
its caret and a quiet sunken fill show focus. "Review your note" stays plain,
with no focus underline or outline. The opt-in checkbox has no extra focus ring;
its checked state is the black circle with a white check.

Use semantic tokens. Do not add product colors, decorative gradients, or a custom
cursor artwork. The contact review sheet alone uses a quiet black-derived shadow
and a 12% black, 2px-blurred backdrop to separate it from the conversation. The native arrow stays constant everywhere through a global
`cursor: default !important` rule, including links, text, pseudo-elements, and
enabled or disabled controls. Do not add hand, text, or disabled-state cursors.
Keep text selection, editing, and keyboard navigation behavior unchanged.

## Typography

The requested typeface is Calibri by Luc(as) de Groot. It is not licensed for
free webfont redistribution. The site names Calibri first in its CSS font
stack, so devices with it installed use it without a font download.

Carlito is the self-hosted fallback, loaded through `next/font/google` in
`src/app/(lab)/layout.tsx`. It is licensed under the SIL Open Font License and is
metric-compatible with Calibri. Do not copy or convert Calibri files from a
Microsoft installation into this project.

The reference uses Suisse Intl. Swiss Typefaces requires a paid license for
web embedding, so it does not replace the requested free font stack.

References:
- [Suisse licensing](https://www.swisstypefaces.com/fonts/suisse/)
- [Microsoft's webfont and font-stack rules](https://learn.microsoft.com/en-us/typography/fonts/font-faq)
- [Carlito source and license](https://github.com/googlefonts/carlito)

The type rules are:

- Body text is 14px with a 1.7 line height, matching the reference's CSS size and
  rhythm while using the requested Calibri family rather than Suisse.
- Headings stay at 14px, weight 700. There is no display-size hero.
- `.t-page`, `.t-h1`, `.t-h2`, `.t-h3`, `.t-row-title`, and `.t-label` share that
  heading role. They do not add uppercase transformation or Markdown prefixes.
- Body, lead, navigation, and metadata inherit the main face and size. Display,
  sans, and serif aliases resolve to the same Calibri/Carlito stack.
- Product labels render 𝑒 at 1.15em to balance its smaller math glyph against the
  other names. Its zero inline line height keeps row and heading spacing unchanged.
- Monospace is reserved for actual code and source transcripts.
- Text fields use 16px below 640px to avoid automatic mobile zoom on focus.

Keep proper names and legal capitalization intact. Homepage prose can use the
reference's conversational lowercase openings, but do not apply a blanket
lowercase transform to documents.

## Links and forms

Directory and navigation links use plain labels. Inline prose links use an
underline where they need to stand apart from surrounding text. Remove the
old `[Label](destination)` notation rather than wrapping it in a new style.

Contact is scripted, not an AI chat. After three timed greeting bubbles, visitors
choose "fun way" or "im boring". The guided path asks for a name, email, message,
and a small addition answer, then opens an editable email draft. The direct path
opens the same draft immediately. The addition question is playful UI, not a
security boundary. Subject suggestions use local rules, not a model or service.
There are no required company or job-title fields.

Incoming bubbles are at most 82% wide, with 16px corners, one 5px corner, 7px
vertical padding, 14px horizontal padding, and 21px line height. Replies align
right in black. Three animated dots mark the delay before each prompt. The
44px composer stays at the bottom with a circular send control. Enter submits
a chat reply, Shift+Enter adds a message line, and / focuses the composer when
not already editing. Reply fields use 16px type at all widths.

The 490px review sheet has editable name, email, subject, and message fields.
On mobile, name and email become separate labelled rows. The sheet scrolls
inside the visible viewport while keeping its send control reachable. Closing
it by the back icon, Escape, or backdrop keeps the draft and restores focus.
Both paths require a name, valid email, and message. Name and email are capped
at 200 characters, subject at 120, and message at 5,000. Subject is optional.
`src/lib/contact-note.ts` shares these limits and validation with the endpoint.

Nothing is sent until the final send control is used. Marketing consent sits
in the action row beside the send circle, outside the scrolling letter. A 16px
circular checkbox accompanies "email me Intuitum updates" in 12px type, with
"monthly at most. unsubscribe anytime." below in 11px type. The whole label is
clickable with a 44px minimum height. It starts unchecked, disables during send,
and resets for a new note. The API receives `name`, `email`, `subject`,
`comments`, `subscribe`, `company_website`, and `form_token`. Keep timing-token
refresh, the honeypot, both rate limits, validation, and error announcements.
Failure leaves the draft intact. Confirmed delivery plays a short synthesized
whoosh and sends the sheet upward, then offers a reset. Direct email remains
linked in the sheet's To row and a no-JavaScript fallback. Unsubscribe behavior
is unchanged. The visual viewport follows mobile keyboards without reacting to
pinch zoom.

## Brand and content

The approved artwork is `public/logo.svg`, `public/lockup.svg`, and
`public/wordmark.svg`. There is one brand version, with no query-based selector.
`logo.tsx` and `lockup.tsx` load these canonical assets rather than duplicating
path data in React.

`logo.svg` is a black 700px squircle. Its path comes from Apple's native SwiftUI
`RoundedRectangle(cornerRadius: 157.5, style: .continuous)` on a 700px square.
The radius is 22.5% of the side, the app-icon proportion documented in
[Liam Rosenfeld's mask comparison](https://liamrosenfeld.com/posts/apple_icon_quest/).
This is a continuous-corner Bézier path, not an SVG `rx` rounded rectangle or a
CSS superellipse approximation. No Apple design-template artwork is embedded.

`wordmark.svg` returns to the original heavier letterforms, with a lowercase
first i. Both i dots are true 140-unit circles centered on their 103-unit stems.
Its viewBox is `-16 0 3634 709`. `lockup.svg` combines the 700px mark with those
same letters in a `0 0 4523 709` canvas. The visible mark-to-word gap remains
189 units. All brand artwork uses hard black `#000000`.

The visible header mark is 20px on desktop and inner pages, 24px on the mobile
homepage, within the existing 40px/48px link targets. Hover dims it through
opacity. The page font, colors, and layout remain unchanged. Social previews
embed the canonical lockup.

Run `scripts/gen-favicons.sh` to regenerate browser and iOS SVG and raster icons
from `public/logo.svg`. They return to the original high-contrast black circle,
now with the white squircle inside instead of a sharp square. The iOS source
has an opaque white background for the system's app-icon mask. Do not edit the
generated icons by hand.

Use Intuitum's existing facts. Preserve legal qualifiers and the entity constant
in `src/lib/entity.ts`. Do not add unsupported product status, customer claims,
metrics, investors, or job openings. Drafts in `src/drafts/` are archived work
outside the build graph, not examples of the current design.

## Review

Inspect desktop and mobile views of the homepage, products, writing, contact,
and legal pages. Check left alignment, text measure, paragraph rhythm, selection
color, hover dimming, keyboard focus, and long-link wrapping. Test required-field
errors, unchecked consent, and both submission outcomes without sending real mail.

Preserve one descriptive `h1`, ordered headings, landmarks, the skip link, native
controls, and reduced-motion support.

`page-frame.tsx` chooses and owns every page entrance. A fresh document loaded
at `/` uses the opening logo sequence from `home-entrance.tsx`: the mark opens
over 780ms at 2.8× scale in the viewport center, then moves to the header after
1330ms over 800ms. Text starts at 1850ms with 70ms staggering and an 800ms
blur/fade/20px rise. Content remains visible without JavaScript.
Every later navigation uses the appear entrance, including the header back link
and browser back/forward to the homepage. The logo intro does not replay when
returning home. Other routes also use appear on direct entry. Content rises 20px while fading
from a 10px blur over 800ms, with 70ms staggering and the homepage's easing.
The shared header mark stays anchored; its navigation fades without moving.
Contact uses the same frame without adding a wrapper around its viewport layout.
Reduced motion skips the entrance. Resize, keyboard or pointer interaction, and
focus on a control finish it immediately. Next.js's automatic main-landmark focus
does not cancel it. No focus outlines, underlines, or hover effects are added.

Contact bubbles enter over 360ms. The review opens over 380ms and leaves over
440ms only after a confirmed send. Reduced motion skips chat delays, typing loops,
and both sheet animations.

There are no copied sponsor assets, investor portraits, videos, or custom cursor.

Run lint, strict TypeScript, `npm run test:contact`, source and history secret
scans, and the production build. Check browser errors and accessibility before delivery.
