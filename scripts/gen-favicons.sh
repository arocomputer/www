#!/usr/bin/env bash
#
# Regenerate the raster favicon assets from the single source of truth:
# src/app/icon.svg. Run this whenever the icon's design or colors change.
#
#   ./scripts/gen-favicons.sh
#
# Produces (all consumed automatically by Next's App Router file conventions):
#   src/app/favicon.ico   multi-resolution ICO (16/32/48) — universal + Safari
#   src/app/apple-icon.png 180x180 — iOS home screen
#
# Requires: rsvg-convert (librsvg) and ImageMagick (magick/convert).

set -euo pipefail

cd "$(dirname "$0")/.."

SRC="src/app/icon.svg"
OUT_DIR="src/app"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

for bin in rsvg-convert magick; do
  command -v "$bin" >/dev/null 2>&1 || { echo "error: '$bin' not found on PATH" >&2; exit 1; }
done

echo "Rendering PNGs from $SRC ..."
for size in 16 32 48 180; do
  rsvg-convert -w "$size" -h "$size" "$SRC" -o "$TMP/icon-$size.png"
done

echo "Assembling multi-resolution favicon.ico ..."
magick "$TMP/icon-16.png" "$TMP/icon-32.png" "$TMP/icon-48.png" "$OUT_DIR/favicon.ico"

echo "Writing apple-icon.png (180x180) ..."
cp "$TMP/icon-180.png" "$OUT_DIR/apple-icon.png"

echo "Done:"
echo "  $OUT_DIR/favicon.ico"
echo "  $OUT_DIR/apple-icon.png"
