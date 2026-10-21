#!/usr/bin/env python3
"""Render the approved logo as printable ASCII after the final sitemap directive."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
WIDTH, HEIGHT = 90, 45
SHADING = " .-:/+osydmNM"


def main():
    """Trace the source alpha contour, keep the letter clear, and preserve crawl rules."""
    pixels = subprocess.check_output([
        "magick", str(ROOT / "src/assets/favicon/orange.png"),
        "-fx", "a*(r-g>0.20?1:0)", "-alpha", "off",
        "-filter", "box", "-resize", f"{WIDTH}x{HEIGHT}!",
        "-depth", "8", "gray:-",
    ])
    outline = subprocess.check_output([
        "magick", str(ROOT / "src/assets/favicon/orange.png"),
        "-alpha", "extract", "-filter", "box",
        "-resize", f"{WIDTH}x{HEIGHT}!", "-depth", "8", "gray:-",
    ])
    lines = []
    for y in range(HEIGHT):
        line = ""
        for x in range(WIDTH):
            coverage = pixels[y * WIDTH + x] / 255
            if outline[y * WIDTH + x] < 240:
                line += SHADING[round(coverage * (len(SHADING) - 1))] if coverage > 0.15 else " "
            else:
                line += "M" if coverage >= 0.55 else " "
        lines.append(("# " + line).rstrip())
    lines = [line for line in lines if line != "#"]
    path = ROOT / "public/robots.txt"
    policy = path.read_text().splitlines()
    sitemap = [index for index, line in enumerate(policy) if line.startswith("Sitemap:")]
    if not sitemap:
        raise SystemExit("robots.txt must end its crawl policy with a sitemap directive")
    path.write_text("\n".join(policy[:sitemap[-1] + 1]) + "\n\n" + "\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
