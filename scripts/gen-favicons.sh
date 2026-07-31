#!/usr/bin/env bash
#
# Regenerate the raster icon assets. Run this whenever the icon design or its
# colors change.
#
#   ./scripts/gen-favicons.sh
#
# There are TWO sources, deliberately:
#
#   src/app/icon.svg         the tab favicon — no tile, transparent, and it
#                            inverts under prefers-color-scheme. Browsers that
#                            support SVG favicons use this file directly.
#   scripts/apple-icon.svg   the iOS home-screen icon — opaque rounded-square
#                            tile. iOS composites transparency onto BLACK, so
#                            this one cannot be transparent, and it is drawn
#                            over the user's wallpaper so it cannot adapt.
#
# Produces (both consumed automatically by Next's App Router file conventions):
#   src/app/favicon.ico    multi-resolution ICO (16/32/48) — Safari + fallback
#   src/app/apple-icon.png 180x180 — iOS home screen
#
# rsvg-convert ignores CSS inside SVG, so favicon.ico rasterises from the
# `fill` presentation attribute — the light-chrome (ink) variant. A static ICO
# cannot adapt; browsers wanting the dark variant use icon.svg.
#
# Requires: rsvg-convert (librsvg) and ImageMagick (magick/convert).

set -euo pipefail

cd "$(dirname "$0")/.."

FAVICON_SRC="src/app/icon.svg"
APPLE_SRC="scripts/apple-icon.svg"
OUT_DIR="src/app"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

for bin in rsvg-convert magick; do
  command -v "$bin" >/dev/null 2>&1 || { echo "error: '$bin' not found on PATH" >&2; exit 1; }
done

echo "Rendering favicon PNGs from $FAVICON_SRC ..."
for size in 16 32 48; do
  rsvg-convert -w "$size" -h "$size" "$FAVICON_SRC" -o "$TMP/icon-$size.png"
done

echo "Assembling multi-resolution favicon.ico ..."
magick "$TMP/icon-16.png" "$TMP/icon-32.png" "$TMP/icon-48.png" "$OUT_DIR/favicon.ico"

echo "Rendering apple-icon.png (180x180) from $APPLE_SRC ..."
rsvg-convert -w 180 -h 180 "$APPLE_SRC" -o "$OUT_DIR/apple-icon.png"

echo "Done:"
echo "  $OUT_DIR/favicon.ico"
echo "  $OUT_DIR/apple-icon.png"
