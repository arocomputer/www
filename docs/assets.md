# Assets

Fonts and images live in `src/assets`, grouped by purpose. Retired artwork is
recoverable from Git history and doesn't belong beside current assets.

| Path                                          | Purpose                                                         |
| --------------------------------------------- | --------------------------------------------------------------- |
| `brand/wordmark.svg`                          | Generated bold vector of the Aro wordmark                       |
| `fonts/wordmark.woff2`                        | Web build of the three-letter variable font                     |
| `fonts/wordmark.ttf`                          | Installable three-letter variable font for downloading          |
| `fonts/specimen.woff2`, `fonts/specimen.json` | Unicode substitution font and its combination count for `/font` |
| `favicon/orange.png`                          | The painted orange icon master                                  |

Reading and interface type, EB Garamond and IBM Plex Mono, comes from the
`@fontsource` packages: Vite bundles the files and the site serves them from its
own origin. The homepage marks, emblem, and product icons are inline SVG in their
components and draw with `currentColor`.

`public` contains stable URLs. `/wordmark.svg` and `/lockup.svg` are generated
copies of the current vector; `/icon.svg`, `/favicon.ico`, and `/touch.png`
come from the painted orange icon. Keep those URLs working for external users.
`/social.png` is generated from the current wordmark. The former `/apple-icon.png`
and `/opengraph-image.png` URLs redirect to `/touch.png` and `/social.png`. Edit
generated files through their sources.

## Choosing a format

- Use HTML/CSS for interface elements and SVG for marks, icons, and diagrams.
  Keep text as text.
- Use WebP for raster artwork, stored losslessly as a master and imported through
  Astro's image pipeline with accurate `widths` and `sizes`, so the browser gets
  a size that fits.
- Keep PNG/ICO where a consumer needs them, such as the social image and the
  public icon URLs. Use WOFF2 for web fonts and TTF only for the font download.

After building, check the emitted formats and byte sizes, and look at the result
on a phone and a desktop. Report measured size changes as measurements.

## Regeneration

### Convert new raster artwork

After `./x setup`, convert an approved PNG with the installed Sharp dependency:

```sh
node --input-type=module - src/assets/example/art.png src/assets/example/art.webp <<'JS'
import sharp from 'sharp';
const [source, destination] = process.argv.slice(2);
await sharp(source).webp({ lossless: true, effort: 6 }).toFile(destination);
console.log(await sharp(destination).metadata());
JS
```

Confirm the reported dimensions match the source, and that `hasAlpha` is true for
transparent artwork, before removing the PNG.

### Rebuild generated assets

Run from the repository root and commit generated outputs alongside source changes:

```sh
# Requires ImageMagick and Python 3.
bash scripts/assets/icons.sh
# A new colorway of the painted icon, when one is needed (requires ImageMagick).
python3 scripts/assets/favicon.py --foreground '#20211e' --background '#eeefe8' --output src/assets/favicon/light.png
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
Drawing dimensions are maintained in the source JSON.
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
Use `--foreground` for the letter and `--background` for the disc. Every page
currently uses the orange master; `Favicon.astro` derives the 48px browser and
180px touch icons from it. The generator leaves the master and public fallback
icons intact.
Its CLI test compares output byte-for-byte with the colorways in
`scripts/assets/fixtures`. Run its palette, texture, alpha, and CLI checks with
`python3 -m unittest discover -s scripts/assets -p 'test_favicon.py'`.
