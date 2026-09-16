#!/usr/bin/env bash
# Regenerate browser and iOS icons from the approved scripts/icons/source.svg.

set -euo pipefail

cd "$(dirname "$0")/../.."

FAVICON_SRC="src/app/(intuitum)/icon.svg"
APPLE_SRC="scripts/icons/apple.svg"
OUT_DIR="src/app/(intuitum)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

command -v magick >/dev/null 2>&1 || {
  echo "error: 'magick' not found on PATH" >&2
  exit 1
}

# Render the white squircle inside the black circular badge.
node --input-type=module <<'JS'
import { readFileSync, writeFileSync } from 'node:fs';

const logo = readFileSync('scripts/icons/source.svg', 'utf8');
const mark = logo.match(/<path\b[^>]*\/>/g)?.join('\n').replaceAll('#000000', '#ffffff');
if (!mark) throw new Error('Expected the canonical squircle path in scripts/icons/source.svg');
writeFileSync('src/app/(intuitum)/icon.svg', `<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="32" cy="32" r="30" fill="#000000"/>
  <g transform="translate(22 22) scale(${20 / 700})">${mark}</g>
</svg>\n`);
writeFileSync('scripts/icons/apple.svg', `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" fill="#ffffff"/>
  <circle cx="256" cy="256" r="210" fill="#000000"/>
  <g transform="translate(186 186) scale(0.2)">${mark}</g>
</svg>\n`);
JS

for size in 16 32 48; do
  magick -background none "$FAVICON_SRC" -resize "${size}x${size}" -depth 8 "$TMP/icon-$size.png"
done

magick "$TMP/icon-16.png" "$TMP/icon-32.png" "$TMP/icon-48.png" "src/app/favicon.ico"
magick -background white "$APPLE_SRC" -resize 180x180 -depth 8 "$OUT_DIR/apple-icon.png"

echo "Generated src/app/favicon.ico and $OUT_DIR/apple-icon.png"
