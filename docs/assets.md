# Assets

Current artwork is in `src/assets`, grouped by purpose. Retired concepts and old
logo variants are recoverable from Git history; they do not belong beside current
assets. Do not regenerate artwork to change layout spacing.

| Directory                                                     | Source and purpose                                              |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| `brand/wordmark.svg`                                          | Generated bold vector of the current Aro wordmark               |
| `fonts/wordmark.woff2`                                        | Three-letter variable font for the header                       |
| `fonts/specimen.woff2`, `fonts/specimen.json`                 | Unicode substitution font and its combination count for `/font` |
| `home/painting.webp`                                          | Lossless 1024 × 1536 painting master                            |
| `home/background.svg`                                         | Generated quality-95 painting plus its vertical reflection      |
| `diffuse/banner.webp`, `e/banner.webp`                        | Approved lossless 2172 × 724 product covers                     |
| `diffuse/gallery.webp`, `e/gallery.webp`, `wove/gallery.webp` | Approved lossless 1254px gallery masters                        |
| `diffuse/lockup.svg`                                          | Official exact vector reference for the illustrated cover       |
| `e/name.svg`                                                  | STIX-derived mathematical e outline; retain `stix.license.txt`  |
| `favicon/`                                                    | Painted PNG masters; `white.png` is generated for `/font`       |

`public` contains stable URLs. `/wordmark.svg` and `/lockup.svg` are generated
copies of the current vector; `/icon.svg`, `/favicon.ico`, and `/touch.png`
come from the painted orange icon. Keep those URLs working for external users.
`/social.png` is generated from the current wordmark, not a retired logo.
The former `/apple-icon.png` and `/opengraph-image.png` URLs redirect to
`/touch.png` and `/social.png`. Do not edit generated files independently of their sources.

## Regeneration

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
The same generator also builds `specimen.woff2` for the `/font` editor and download.
Its printable Unicode characters map deterministically to the existing a, r, o
shapes; uppercase logo letters keep their lowercase shape, and spaces remain spaces.
The original input text is preserved. Unassigned characters use the o shape.
`specimen.json` records the Unicode version and number of independently substituted
characters, after lowercasing and excluding whitespace and the three fixed logo
letters. The caption displays 3 raised to that count, rather than a flat number.
The specimen font retains the wordmark's original 400–700 weight axis.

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

Current gallery and Diffuse generation prompts live in `scripts/assets/prompts`.
The approved rasters, not chat attachment filenames, are the editable reference.
The e cover incorporates the supplied block-e mark into cobalt paper texture.
The Diffuse cover incorporates its cream lockup into the citron illustration.
Preserve the approved shapes, paper texture, proportions, and mobile crop.

The mathematical e outline derives from STIX Two Math's U+1D486 glyph, exported
with fontTools SVGPathPen and flipped into SVG coordinates. The font is not
loaded at runtime. Its license remains in `src/assets/stix.license.txt`.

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
