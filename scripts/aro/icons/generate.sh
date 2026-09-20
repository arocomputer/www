#!/usr/bin/env bash
# Regenerate Aro's browser and iOS icons from the approved standalone mark.

set -euo pipefail

cd "$(dirname "$0")/../../.."

FAVICON_SRC="public/aro/icon.svg"
APPLE_SRC="scripts/aro/icons/apple.svg"
OUT_DIR="public/aro"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

command -v magick >/dev/null 2>&1 || {
  echo "error: 'magick' not found on PATH" >&2
  exit 1
}

# Place the white Aro mark on the same continuous-corner squircle at every size.
node --input-type=module <<'JS'
import { readFileSync, writeFileSync } from 'node:fs';

const logo = readFileSync('scripts/aro/icons/source.svg', 'utf8');
const mark = logo.match(/<path\b[^>]*\/>/g)?.join('\n').replaceAll('#000000', '#ffffff');
if (!mark) throw new Error('Expected the canonical Aro paths in scripts/aro/icons/source.svg');
const squircle = 'M700 350V459.235C700 528.563 700 563.226 688.201 600.54C673.373 641.28 641.28 673.373 600.54 688.201C563.226 700 528.563 700 459.235 700H240.765C171.437 700 136.774 700 99.46 688.201C58.72 673.373 26.627 641.28 11.799 600.54C0 563.226 0 528.563 0 459.235V240.765C0 171.437 0 136.774 11.799 99.46C26.627 58.72 58.72 26.627 99.46 11.799C136.774 0 171.437 0 240.765 0H459.235C528.563 0 563.226 0 600.54 11.799C641.28 26.627 673.373 58.72 688.201 99.46C700 136.774 700 171.437 700 240.765Z';

writeFileSync('public/aro/icon.svg', `<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <path d="${squircle}" transform="translate(2 2) scale(${60 / 700})" fill="#000000"/>
  <g transform="translate(11 15) scale(${42 / 533})">${mark}</g>
</svg>\n`);
writeFileSync('scripts/aro/icons/apple.svg', `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" fill="#ffffff"/>
  <path d="${squircle}" transform="translate(46 46) scale(${420 / 700})" fill="#000000"/>
  <g transform="translate(109 151) scale(${294 / 533})">${mark}</g>
</svg>\n`);
JS

for size in 16 32 48; do
  magick -background none "$FAVICON_SRC" -resize "${size}x${size}" -depth 8 "$TMP/icon-$size.png"
done

magick "$TMP/icon-16.png" "$TMP/icon-32.png" "$TMP/icon-48.png" "$OUT_DIR/favicon.ico"
magick -background white "$APPLE_SRC" -resize 180x180 -depth 8 "$OUT_DIR/apple-icon.png"

echo "Generated $OUT_DIR/favicon.ico and $OUT_DIR/apple-icon.png"
