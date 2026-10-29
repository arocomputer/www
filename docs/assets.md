# Assets

Current artwork is in `src/assets`, grouped by purpose. Retired concepts and old
logo variants are recoverable from Git history; they do not belong beside current
assets. Do not regenerate artwork to change layout spacing.

| Directory                                                                         | Source and purpose                                              |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `brand/wordmark.svg`                                                              | Generated bold vector of the current Aro wordmark               |
| `fonts/wordmark.woff2`                                                            | Three-letter variable font for the header                       |
| `fonts/wordmark.ttf`                                                              | Installable three-letter variable font for downloading          |
| `fonts/specimen.woff2`, `fonts/specimen.json`                                     | Unicode substitution font and its combination count for `/font` |
| `home/painting.webp`                                                              | Lossless 1024 × 1536 painting master                            |
| `home/background.svg`                                                             | Generated quality-95 painting plus its vertical reflection      |
| `diffuse/banner.webp`, `ask/banner.webp`, `search/banner.webp`, `tap/banner.webp` | Approved lossless 2172 × 724 product covers                     |
| `diffuse/gallery.webp`, `wove/gallery.webp`                                       | Approved lossless 1254px gallery masters                        |
| `ask/gallery.webp`, `search/gallery.webp`, `tap/gallery.webp`, `aft/gallery.webp` | Lossless 1254px transparent black-ink gallery masters           |
| `diffuse/lockup.svg`                                                              | Official exact vector reference for the illustrated cover       |
| `ask/lockup.svg`                                                                  | Official Ask lockup from its repository, used for the cover     |
| `tap/lockup.svg`                                                                  | Official Tap lockup from its repository, used for the cover     |
| `search/lockup.svg`                                                               | Official Search lockup from its repository, used for the cover  |
| `favicon/`                                                                        | Painted PNG masters; `white.png` is generated for `/font`       |

`public` contains stable URLs. `/wordmark.svg` and `/lockup.svg` are generated
copies of the current vector; `/icon.svg`, `/favicon.ico`, and `/touch.png`
come from the painted orange icon. Keep those URLs working for external users.
`/social.png` is generated from the current wordmark, not a retired logo.
The former `/apple-icon.png` and `/opengraph-image.png` URLs redirect to
`/touch.png` and `/social.png`. Do not edit generated files independently of their sources.

The approved Aft cover is `aft/banner.webp`, a lossless 2171 × 724 master with
warm clay, pale peach, and burgundy paired arches. Its bottom-left lockup uses
the official paired-space symbol and wordmark from the Aft repository's
`assets/lockup/white.svg`, saved locally as `aft/lockup.svg`. The Search, Tap, and
Aft covers are retained as approved masters; their local product pages are retired.
Keep fine grain consistent across the artwork and lettering, without broad bands
through the lockup.

## Format and loading choices

Choose the representation for every new visual element before adding it. Consider
transferred bytes, decoding and rendering work, display size, transparency, and
browser support together. Use the smallest suitable asset that preserves the
approved appearance and behavior; compare the actual output rather than assuming
a file extension guarantees faster loading.

- Use native HTML/CSS for interface elements and SVG for vector marks, icons, and
  static diagrams. Keep text as text; avoid rasterizing content the browser can
  render clearly and accessibly.
- Use WebP for raster artwork, including transparent ink illustrations. Store
  approved masters losslessly to preserve texture and alpha, then let Astro
  generate appropriately sized delivery images. Convert generated PNG artwork
  before adding it to the catalog; remove redundant PNG copies after checking
  dimensions, visible pixels, and transparency.
- Keep PNG/ICO where an existing consumer requires them, such as the social image
  and public favicon/touch URLs. Use WOFF2 for web fonts and TTF for the installable
  font download. Preserve documented public
  formats and URLs rather than applying a blanket conversion.

Import artwork from `src/assets` through Astro's image pipeline. Supply intrinsic
dimensions, responsive widths, and an accurate `sizes` value matching the CSS.
Reuse the shared gallery and cover options so preloading and navigation prepare
the same image the page displays. Do not send full-size masters for small artwork
or upscale a source to manufacture resolution.

Make the initial composition available promptly: reserve space to prevent layout
shifts, prioritize visible artwork, and defer below-the-fold images where the
page permits it. The horizontal gallery deliberately loads eagerly, with high
priority only on the selected product; preserve that exception and the readiness
rules in [Design](design.md#loading-and-navigation). Do not add scripts, animation
runtimes, or new font downloads for an element that existing components can render.

Before finishing, build the site and inspect the emitted image formats, dimensions,
and byte sizes. Check the rendered result at desktop and phone sizes for texture,
transparent edges, crop, and layout stability. Report measured size changes as
such; do not claim a faster load time without measuring it. Keep one-off results
in the review, not in this maintenance guide.

## Regeneration

### Convert new raster artwork

After `./x setup`, use the installed Sharp dependency to convert an approved PNG
without installing another tool. Replace the example ID with the asset directory:

```sh
node --input-type=module - src/assets/ask/gallery.png src/assets/ask/gallery.webp <<'JS'
import sharp from 'sharp';
const [source, destination] = process.argv.slice(2);
await sharp(source).webp({ lossless: true, effort: 6 }).toFile(destination);
console.log(await sharp(destination).metadata());
JS
```

Use a destination that does not already contain approved artwork. Confirm the
reported width/height match the source and `hasAlpha` is true for transparent
artwork. Compare decoded visible pixels and alpha when exact preservation matters;
compare file sizes and inspect the image on its actual page background. Remove
the superseded PNG only after those checks, then update its import and inventory
in this guide. A conversion changes encoding, not the approved design. Keep
generation prompts for creating artwork separate from conversion commands.

### Rebuild generated assets

Run from the repository root and commit generated outputs alongside source changes:

```sh
# Requires cwebp; preserves the lossless master and its geometry.
python3 scripts/assets/home.py
# Requires ImageMagick and Python 3.
bash scripts/assets/icons.sh
# New page-specific colorways reuse the approved contour and texture (requires ImageMagick).
python3 scripts/assets/favicon.py --foreground '#242420' --background '#faf9f6' --output src/assets/favicon/white.png
python3 scripts/assets/favicon.py --foreground '#faf9f6' --background '#242420' --output src/assets/favicon/black.png
# Refresh the commented ASCII logo in robots.txt from the same painted icon.
python3 scripts/assets/robots.py
# Requires Node dependencies.
npm run social
# Use an isolated Python environment with fontTools and Brotli.
python3 -m venv /tmp/aro-font
/tmp/aro-font/bin/pip install -r scripts/assets/requirements.txt
/tmp/aro-font/bin/python scripts/assets/wordmark.py
```

The robots artwork generator replaces the commented footer after the final
sitemap directive, without a caption or marker in the served file. The blob and
lowercase a come from `src/assets/favicon/orange.png`. The source alpha channel
supplies the uneven outer contour; no circle or ellipse is fitted. Only that
outer edge uses the printable ASCII ramp ` .-:/+osydmNM`. Inside the blob, paint
is `M` and the letter is literal whitespace, preventing punctuation streaks in
the counter, crossbar, and stem. The 90-column, 45-row sampling preserves more
of the source's asymmetric contour while fitting the desktop transcript column.
The layout assumes the common 1:2 monospace cell proportions. There are no
Unicode blocks, Braille, ANSI escapes, or artwork captions; every artwork line
is a robots comment. Exact proportions still depend on the viewer's font.

The sampling and font-ratio choices follow
[Chafa's character-rendering guidance](https://hpjansson.org/chafa/man/).

The wordmark generator reads `scripts/assets/wordmark.json`, writes the
font and bold vector, and synchronizes both public vector URLs. Run `npm run social`
after regenerating it. The font contains only a, r, o, and space, with weights
400–700. Use real font weight, not synthetic bold, stretching, or added tracking.
Body text remains Helvetica. Drawing dimensions are maintained in the source JSON.
The `/font` download uses `wordmark.ttf`, saved as `Aro.ttf` and installed under
the family name `Aro Font`. Keep the internal family, full, unique, and PostScript
names consistent when regenerating it; web-only font names remain separate.
It contains only the three logo glyphs and space; A/R/O and a/r/o map to the same
drawn lowercase shapes. It retains the continuous 400–700 weight axis and named
Regular (400), Medium (500), Semibold (600), and Bold (700) instances. Export it
directly as uncompressed TrueType from the wordmark source, not by renaming a WOFF2.
Keep WOFF2 for browser delivery; the TTF is fetched only when downloaded.

The same generator also builds `specimen.woff2` for the `/font` editor.
Its printable Unicode characters map deterministically to the existing a, r, o
shapes; uppercase logo letters keep their lowercase shape, and spaces remain spaces.
The original input text is preserved. Unassigned characters use the o shape.
`specimen.json` records the Unicode version and number of independently substituted
characters, after lowercasing and excluding whitespace and the three fixed logo
letters. The caption displays 3 raised to that count, rather than a flat number.
The specimen font retains the wordmark's original 400–700 weight axis.
After regeneration, verify the TTF's glyph coverage and weight instances with
`/tmp/aro-font/bin/python -m unittest discover -s scripts/assets -p 'test_wordmark.py'`.
Check the actual download from `/font`; validate desktop installation with Font Book
or the target application's font manager when a desktop environment is available.

`favicon.py` creates any RGB colorway from the approved orange/cream master.
It separates the letter from the painted disc, transfers their luminance grain to
the chosen colors, and preserves the original alpha contour. Colors accept #RGB
or #RRGGBB, including black and white; texture remains visible at either extreme.
Use `--foreground` for the letter and `--background` for the disc. The `/font`
colorway matches its light canvas (`#faf9f6`) and ink (`#242420`) in both themes.
`black.png` is the inverse: light lettering on the same dark ink color. Both are
available as `Favicon` color variants; `/font` continues to use `white`.
Astro derives the 48px browser and 180px touch icons from the generated master.
The generator leaves existing colorways and public fallback icons intact.
Run its palette, texture, alpha, and CLI checks with
`python3 -m unittest discover -s scripts/assets -p 'test_favicon.py'`.

Current gallery and product-cover generation prompts live in `scripts/assets/prompts`.
Search, Tap, and Aft were generated as original abstract ink artwork without image
references. Ask retains its three loosely interlocking angular loops, with fine
ink strokes matched to Wove using the approved rasters as edit references. Preserve
its shape, irregular edges, and open interiors. All four use transparent negative
space so the gallery's orange canvas shows through.
The approved rasters, not chat attachment filenames, are the editable reference.
The Diffuse cover incorporates its cream lockup into the citron illustration.
The Ask cover uses the branching cobalt, cream, and apricot composition, with its
official lowercase lockup printed in textured cream at the bottom left. Its source
vector comes from `assets/white/lockup.svg` in the Ask repository; use the complete
symbol and lettering as one unit when editing, preserving proportions and spacing.
The Search cover uses violet, ivory, and tangerine, with the official Search
lockup printed in textured ivory at bottom left. Its source is
`assets/white/lockup.svg` in the Search repository. Keep contour lines continuous:
each must close around the landform or reach the canvas boundary, without interior
endpoints, merged paths, or missing segments.
The Tap cover uses powder blue, petrol, and butter yellow, with two diagonal
yellow ovals and petrol dots. Its official lockup sits at bottom left, sourced
from `assets/white/lockup.svg` in the Tap repository. Keep the paper grain subtle
and uniform, without coarse fibers or crumpled ridges.
Preserve the approved shapes, paper texture, proportions, and mobile crop.

## Delivery

Astro generates responsive WebP derivatives at build time. `src/lib/productImages.ts`
and `src/lib/galleryImages.ts` share exact source options between rendering and navigation
preparation. Keep dimensions, `sizes`, and CSS crop rules in agreement, including
high-density phones and short landscape screens. The homepage uses the same SVG
URL for preload, decode, and root background. It repeats every 300vw with a mirrored
boundary. Original source masters remain lossless; the delivery tile uses quality 95.
Product and gallery derivatives retain quality 85.

Article figures are maintained as native SVG/HTML in `src/components/diagrams`,
with mobile geometry and accessible descriptions. They are conceptual diagrams,
not measured metrics. Do not replace them with generated artwork or interactive demos.
