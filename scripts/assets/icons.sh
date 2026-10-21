#!/usr/bin/env bash
# Generate fallback browser and touch icons from the homepage's approved painted mark.
set -euo pipefail

cd "$(dirname "$0")/../.."

FAVICON_SRC="src/assets/favicon/orange.png"
OUT_DIR="public"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

command -v magick >/dev/null 2>&1 || {
  echo "error: 'magick' not found on PATH" >&2
  exit 1
}

for size in 16 32 48; do
  magick "$FAVICON_SRC" -resize "${size}x${size}" -depth 8 "$TMP/icon-$size.png"
done

magick "$TMP/icon-16.png" "$TMP/icon-32.png" "$TMP/icon-48.png" "$OUT_DIR/favicon.ico"
magick "$FAVICON_SRC" -resize 180x180 -depth 8 "$OUT_DIR/apple-icon.png"

# Retain the public SVG URL with the same current painted icon, not the retired logo.
python3 - <<'ICON'
import base64
from pathlib import Path
source = base64.b64encode(Path("public/apple-icon.png").read_bytes()).decode("ascii")
Path("public/icon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">'
    f'<image width="180" height="180" href="data:image/png;base64,{source}"/></svg>\n'
)
ICON

echo "Generated $OUT_DIR/favicon.ico and $OUT_DIR/apple-icon.png"
