#!/usr/bin/env bash
# Regenerate the raster favicon and iOS icon from their SVG sources.

set -euo pipefail

cd "$(dirname "$0")/.."

FAVICON_SRC="src/app/icon.svg"
APPLE_SRC="scripts/apple-icon.svg"
OUT_DIR="src/app"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

command -v magick >/dev/null 2>&1 || {
  echo "error: 'magick' not found on PATH" >&2
  exit 1
}

for size in 16 32 48; do
  magick -background none "$FAVICON_SRC" -resize "${size}x${size}" -depth 8 "$TMP/icon-$size.png"
done

magick "$TMP/icon-16.png" "$TMP/icon-32.png" "$TMP/icon-48.png" "$OUT_DIR/favicon.ico"
magick -background white "$APPLE_SRC" -resize 180x180 -depth 8 "$OUT_DIR/apple-icon.png"

echo "Generated $OUT_DIR/favicon.ico and $OUT_DIR/apple-icon.png"
