#!/usr/bin/env python3
"""Encode the lossless homepage master for delivery and mirror it in a self-contained SVG.

Requires cwebp. Keeps the master and its 1024 × 1536 geometry unchanged; only
this generated browser asset uses quality-95 compression.
"""

import base64
from pathlib import Path
import subprocess
import tempfile


def main():
    """Rebuild the seamless tile used by both preloading and the root background."""
    root = Path(__file__).resolve().parents[2]
    artwork = root / "src/sites/aro/assets/artwork"
    with tempfile.TemporaryDirectory() as temporary:
        encoded = Path(temporary) / "painting.webp"
        subprocess.run(
            [
                "cwebp", "-quiet", "-q", "95", "-m", "6", "-sharp_yuv",
                str(artwork / "painted-repeat.webp"), "-o", str(encoded),
            ],
            check=True,
        )
        data = base64.b64encode(encoded.read_bytes()).decode("ascii")
    (artwork / "painted-canvas.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" '
        'xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="3072" '
        'viewBox="0 0 1024 3072"><defs><image id="painting" width="1024" '
        f'height="1536" xlink:href="data:image/webp;base64,{data}"/></defs>'
        '<use xlink:href="#painting"/><use xlink:href="#painting" '
        'transform="translate(0 3072) scale(1 -1)"/></svg>\n'
    )


if __name__ == "__main__":
    main()
