# Aro artwork

The homepage carries a long company introduction over cobalt, vermilion, golden
yellow, and cream. Bold black Helvetica is set at 20px directly on the painting,
with an opening drop cap and subsequent first-line indents. The centered reading
column grows to 560px, with 30px line height and 16px paragraph gaps. The compact
capsule heading introduces the article; the shared header stays fixed during
reading. A small black copyright sits flush at the bottom-left of the page and
scrolls with it.
A Privacy pill sits at the bottom-right of the page, 12px from the right edge.
The copyright has a 2.5px left inset matching the font's visible bottom gap,
with no added bottom inset. There is no puzzle.
Software details live on their own page; Privacy keeps its reading layout.

The original studio mockup was created with the built-in image generator on
October 19, 2026. Its archived crops and the current Software illustrations are
stored as lossless WebP masters. The homepage uses a separately encoded delivery
copy as described below. Keep the shapes, fine lines, paper texture, and proportions intact.

## Wordmark

`src/sites/aro/assets/fonts/aro-wordmark.woff2` is the custom Aro Wordmark variable
font. It contains lowercase `a`, `r`, `o`, and space for the company wordmark;
body text remains Helvetica. Use `font-family: "Aro Wordmark"` and `font-weight`
400–700, with Regular (400), Medium (500), Semibold (600), and Bold (700) instances.
Do not apply synthetic bold or extra CSS letter spacing.

### Drawing system

The compact grotesk retains the original concept's broad curves, double-storey
`a`, open `r`, and squared round `o`. All letterforms are now drawn together in
`scripts/aro/wordmark-masters.json`. These dimensions are Aro-specific design
choices, informed by the references below, not universal typography rules.
Values in this table are drawing units; the export multiplies them by two into
1000-unit font coordinates.

| Property                             |         Regular |            Bold |
| ------------------------------------ | --------------: | --------------: |
| Flat stem                            |              34 |              68 |
| Round vertical stroke                |              36 |              70 |
| Main horizontal stroke               |              28 |              54 |
| Flat x-height                        |             288 |             288 |
| Overshoot above/below flat alignment |               6 |               6 |
| `a` / `r` / `o` outline widths       | 270 / 178 / 296 | 282 / 190 / 308 |
| `ar` / `ro` closest horizontal gaps  |         48 / 30 |         42 / 24 |

Horizontal strokes are lighter than verticals, and round sides slightly heavier
than flat stems, to balance perceived weight. The `a` has a larger lower counter
and a less dense bowl; its top opening, crossbar, and stem are adjusted together.
The `r` has a lighter shoulder and a straight inner stem instead of the previous
taper. The `o` uses paired inside/outside curves, shorter flat stretches, and
bilateral symmetry. Curve-to-curve joins share tangent directions; corners at
terminals and branch junctions are intentional. Both masters share node order
and contour topology. The `o` uses ties-to-even rounding during quadratic export
to preserve mirrored half-unit control points.

The weight mapping uses stem widths 34, 43, 54, and 68 at CSS weights 400, 500,
600, and 700. These approximately proportional steps establish the progression;
the `avar` table maps CSS weights to those design positions. Glyphs widen slightly
and sidebearings tighten as weight increases. Spacing is designed for `aro` at its
actual header size, not locked to the old artwork's width. There is no extra
pair-kerning table for this three-letter mark.

### Sources and rebuilding

The font generator reads both masters and metrics from `wordmark-masters.json`.
It also produces `src/sites/aro/assets/wordmark.svg` as a synchronized bold vector
export. Edit the JSON source, not the generated SVG or WOFF2:

```sh
python3 -m venv /tmp/aro-wordmark-font-env
/tmp/aro-wordmark-font-env/bin/pip install -r scripts/aro/wordmark-requirements.txt
/tmp/aro-wordmark-font-env/bin/python scripts/aro/wordmark.py
```

No font tooling is needed for normal site builds. Both Aro layouts preload the
same WOFF2. `Header.astro` renders `aro` as HTML text at weight 700. The black
capsule is 60 × 24px, with 9px visible letter height from a 15px font size. Font
metrics include the overshoot; a 0.5px downward optical adjustment balances the
mark inside the pill. The home mark is non-interactive and has an accessible
name; elsewhere its link is named “Aro home.” e retains its own identity.

Proof all four weights enlarged and at 9px visible height, on light and dark
backgrounds, at 1× and 2× pixel density. Inspect the `a` counter and shoulder of
`r` at intermediate weights, not just endpoints. Check rounded letters against
flat terminals, spacing rhythm, and keyboard focus in the actual header. The
font is unhinted; evaluate rendering on target browsers before changing its size.

### Design references

- [Glyphs: Drawing good paths](https://glyphsapp.com/learn/drawing-good-paths) — extremum placement, clean handles, and fitting opposing curves.
- [Glyphs: Harmonization](https://glyphsapp.com/learn/harmonization) — relationships between inside/outside curves and adjoining segments.
- [FontForge: Trusting Your Eyes](https://github.com/fontforge/designwithfontforge.com/blob/gh-pages/en-US/Trusting_Your_Eyes.md) — stroke-weight corrections, overshoot, and testing for the intended use.
- [Glyphs: Spacing](https://glyphsapp.com/learn/spacing) — judge spacing in context and at the intended size.
- [Glyphs: Distributing weights](https://glyphsapp.com/learn/multiple-masters-part-3-setting-up-instances#distributing-weights) — proportional stem growth as a starting point, refined visually.

## Homepage painting

`painted-repeat.webp` is a 1024 × 1536 painting generated with the built-in image
tool from `painted-forms.webp`. The prompt requested a tall vertical continuation
of the cobalt branches, vermilion curves, golden shapes, and cream gouache texture,
without text, UI, or borders. Source output:
`exec-923b4c23-8df9-4e95-8a18-38bf82feaeb5.png` in the design chat.

The root canvas uses `painted-canvas.svg`, containing the painting followed by
its vertical reflection. Rebuild it with `python3 scripts/aro/home-artwork.py`
(requires `cwebp`). The generator encodes the unchanged lossless master at WebP
quality 95 with sharp chroma conversion, then embeds that delivery copy once.
This reduces the image transfer while retaining its original dimensions and
composition. Keep the lossless master; visually review texture before changing
encoding settings. Each 1024 × 3072 pair scales to the viewport width (300vw tall).
Both joins share the same edge pixels, so the artwork can repeat through any
article length without a hard seam. The source is fetched once; the SVG stays
decorative and hidden from assistive technology. The article sets the page height,
with 40–96px between the final words and the footer, then 6px below its pills.

## Original studio crops

All four files live in `src/sites/aro/assets/artwork/`. Coordinates refer to the
1536 × 1024 approved mockup and describe the crop's left, top, width, and height.

| Asset                | Left | Top | Width | Height |
| -------------------- | ---: | --: | ----: | -----: |
| `painted-forms.webp` |  315 |  28 |  1188 |    623 |
| `e.webp`             |  315 | 709 |   379 |    191 |
| `diffuse.webp`       |  723 | 709 |   372 |    191 |
| `wove.webp`          | 1126 | 709 |   377 |    191 |

The full mockup remains in the design chat. The checked-in crops are self-contained
and need no generation service or outside files at build or runtime. Astro imports
them as static assets; native images render them at their natural proportions
without another lossy conversion. These crops preserve the original design
reference; the current homepage uses the painting described above.

## Software collection assets

The Software page uses the approved second compact orange collection mockup,
`exec-a3d92aac-af00-49a8-89a9-aa6aec889ae6.png`, retained in the design chat.
These illustrations are also direct, lossless pixel crops; they include the
original orange background and ink grain. No artwork was regenerated.

| Asset                   | Left | Top | Width | Height |
| ----------------------- | ---: | --: | ----: | -----: |
| `software-e.webp`       |  261 | 294 |   112 |    112 |
| `software-diffuse.webp` |  624 | 294 |   112 |    112 |
| `software-wove.webp`    |  993 | 294 |   112 |    112 |

The table records the archived source crop positions. The current page shows
Diffuse, e, then Wove in a freely scrolling horizontal gallery. Each product
occupies one viewport's width, with no snapping or automatic centering.

The displayed assets are 1254 × 1254 transparent, lossless WebP recreations made
with the built-in image generator from the original 112px crops. They preserve
the overlapping stippled planes, orbital loops, and warped grid, with freshly
resolved ink edges and transparent space so the page supplies the orange.
The original crops remain archived unchanged. Current assets:

- `src/sites/aro/assets/artwork/software-diffuse-hires.webp`
- `src/sites/aro/assets/artwork/software-e-hires.webp`
- `src/sites/aro/assets/artwork/software-wove-hires.webp`

Exact [generation prompts](design-explorations/products/artwork-prompts.json)
record the restoration instructions. The output was encoded losslessly without
resizing; display is capped at 340px. Generated source PNGs in the design chat:
Diffuse `exec-36ac918c-eb02-4d6f-91cc-db876c9e242b.png`,
e `exec-b883bfd5-89d0-485f-9ce3-e530a895e7da.png`, and
Wove `exec-a454b420-16ed-48c0-a778-0ddec67fce0d.png`.

Artwork shrinks in short windows to keep captions visible without vertical
scrolling. The surface remains `#f74d10`; labels and descriptions remain HTML
in bold Helvetica. A hidden heading supplies the accessible page title.

The three generated layout concepts are saved in
[Products concepts](design-explorations/products/README.md) for later reference.
They are not used by the page.

## e product name

The Software heading for e uses `src/sites/aro/assets/e-name.svg`, the
mathematical bold italic small e (U+1D486) from STIX Two Math. Its filled outline
preserves the mathematical letter's tapered strokes, open bowl, and angled
terminal; do not thicken it with a uniform stroke or stretch its proportions.
The gallery heading displays it in a 17 × 18px box.
Accessible plain-text "e" accompanies the decorative heading SVG. The e product
description begins with the same bold outline, sized to Helvetica's lowercase
height using `ex` units and aligned to its baseline. Its alternative text is "e";
the rest of the description remains ordinary bold Helvetica.

Source: [STIX Two Math](https://github.com/google/fonts/tree/main/ofl/stixtwomath),
`STIXTwoMath-Regular.ttf`, glyph `u1D486`. The outline was exported with fontTools
`SVGPathPen`, flipped vertically into SVG coordinates, and framed with 10 font
units of padding around its bounds. The font is not loaded at runtime.
The accompanying `src/sites/aro/assets/stix-OFL.txt` retains the source copyright
and SIL Open Font License 1.1.

## Diffuse product identity

The cover and brand assets live in `src/sites/aro/assets/diffuse/`.

- `banner-citron-lockup.webp` is the current cover, regenerated with the
  user-supplied official lockup as an image reference. Its warm cream lettering
  shares the printed texture of the illustration. Source generation:
  `exec-3924655b-9975-4bd8-96cd-4377499af93b.png`, losslessly encoded.
  The [edit prompt](design-explorations/diffuse/citron-lockup-prompt.txt) records the request.
- `lockup.svg` stores the exact user-supplied official symbol and uppercase
  wordmark geometry, recolored cream. The repo clone at
  `/home/fschr/room/code/repos/diffuse` (commit
  `78bcd0b2061a74ddc91d7bb4639d9cf23a70148c`) supplied only the symbol, not this wordmark.
  The generated banner is a raster interpretation; the SVG is the precise master.
- Archived `banner-citron.webp` is the 2172 × 724 cover: a citron field with
  warm cream parallel curves and a red disc, finished with subtle paper texture.
  Converted losslessly without resizing from the approved built-in image generation
  `exec-40bff4a7-9c88-4dbc-8dc5-b63a7c130442.png`. The artwork has no baked-in logo.
- Archived `banner-landscape.webp` is the 2172 × 724 cover: a blurred sunlit
  meadow, green hills, blue sky, clouds, and soft foreground flowers. It has no
  text or added grain. Generated with the built-in image tool and encoded
  losslessly without resizing from
  `exec-eab0825e-67fa-4143-a3d1-599a782d98ff.png` in the design chat.
- `banner.webp` is the archived acid-yellow/black abstract cover, no longer
  displayed. Its [generation prompt](design-explorations/diffuse/banner-prompt.json)
  remains available for provenance.
- Archived `logo.svg` preserves the original symbol paths in solid white.
  The former lowercase Helvetica lockup was a site treatment, not an official wordmark.
- Archived `profile.svg` preserves the paths and relative placement of the original
  [profile mark](https://github.com/arocomputer/diffuse/blob/78bcd0b2061a74ddc91d7bb4639d9cf23a70148c/assets/logo/profile.svg),
  uniformly scaled into a 320px square centered in a transparent 512px canvas. The mark is solid
  white (`#FFFFFF`), without a shadow. No raster texture, noise filter, or generated logo
  is involved in the mark.
- Archived `profile-sky.webp` is the generated square blue-sky background with a softly
  blurred white cloud, converted losslessly from
  `exec-5b936f97-4e55-469f-ac09-b0913a6b97c3.png`. Only the background was generated.
  The profile treatment is no longer displayed on the page.

`Diffuse.astro` preserves the cover's 3:1 aspect ratio on desktop so the full
illustrated composition remains visible. Its 180px minimum height on
narrow screens uses `object-fit: cover` anchored left and bottom to retain the integrated lockup. The image has the
accessible name “Diffuse” inside the page heading. Check both framings before replacing the banner.

## Article diagrams

The Diffuse product note uses the same native SVG approach in
`DiffuseContext.astro` and `DiffuseVerification.astro`, styled by
`diffuse-diagrams.css`. They show repository inputs and the independent
verification step documented in Diffuse's `docs/architecture.md` and implemented
in `review/agent_client.py`. The repository map and verification decision paths are illustrative, not
acceptance rates or data volumes. Cream, citron, and muted red match the banner
palette. Figures extend beyond the prose to 1040px, while mobile figures
rearrange the geometry rather than shrinking desktop labels.

The save article's illustrations are maintained as native SVG inside
`SaveSequence.astro` and `SaveInterruption.astro`. They are conceptual diagrams,
not generated artwork or measured plots. The golden page remains their canvas;
darker blue and rust distinguish original and replacement contents. Mobile
geometry and accessible descriptions live with the components. No video,
recording tools, or playback scripts are part of these figures.
See [Design](design.md) for the visual contract and references.

## e product cover

`src/sites/aro/assets/e/banner-cobalt.webp` is the approved 2172 × 724 cobalt
and warm cream banner, with the smaller block e mark integrated into the paper
texture. It is a lossless WebP copy of the built-in image-generation output
`exec-22fb1851-aece-436c-9a93-8f87a6873e96.png`. The user's `lowercase-e.svg`
and the earlier blue-and-cream banner supplied the references.

The final edit requested: “Move the cream block e logo a little higher and
reduce its size to match the original banner's placement and scale; retain the
3:1 canvas, cobalt pigment texture, and cream lower-right curve.” Use the
approved raster as-is. The shared product frame keeps the existing dimensions
and rounded corners, anchoring mobile crops to the left so the mark stays visible.

## Editing

Keep labels, navigation, descriptions, and links in HTML. Product images are
decorative within links whose captions provide accessible names. The hero has a
descriptive alternative. Preserve product qualifiers in the shared catalog.
Check Software’s horizontal gallery at desktop and mobile sizes, including
the full caption and unchanged artwork proportions. Check the edge-to-edge homepage crop at desktop and mobile widths.
Do not regenerate the artwork to adjust spacing or sizing.
