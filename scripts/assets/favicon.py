#!/usr/bin/env python3
"""Recolor the approved painted favicon with any foreground/background RGB pair.

Requires ImageMagick. Preserves the source contour, alpha, letter shape, and grain;
outputs a full-resolution PNG master for Astro's existing icon-size pipeline.
"""

import argparse
from pathlib import Path
import re
import statistics
import subprocess


SOURCE = Path(__file__).resolve().parents[2] / "src/assets/favicon/orange.png"


def color(value):
    """Parse #RGB or #RRGGBB into an opaque RGB triple, rejecting invalid colors."""
    if not re.fullmatch(r"#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})", value):
        raise argparse.ArgumentTypeError("Use a hex color such as #fff or #242420")
    digits = value[1:]
    if len(digits) == 3:
        digits = "".join(digit * 2 for digit in digits)
    return tuple(int(digits[index:index + 2], 16) for index in (0, 2, 4))


def recolor(pixels, foreground, background):
    """Transfer the canonical orange/cream source's grain to RGB colors, retaining RGBA alpha."""
    samples = [[], []]
    for index in range(0, len(pixels), 4):
        red, green, blue, alpha = pixels[index:index + 4]
        if alpha >= 250:
            samples[red - green > 51].append((54 * red + 183 * green + 19 * blue) / 256)
    if not all(samples):
        raise ValueError("The source must contain both painted ink and paper")
    midpoints = [statistics.median(values) for values in samples]
    result = bytearray(len(pixels))
    for index in range(0, len(pixels), 4):
        red, green, blue, alpha = pixels[index:index + 4]
        chroma = red - green
        letter = 1 - min(1, max(0, (chroma - 24) / 48))
        light = (54 * red + 183 * green + 19 * blue) / 256
        grain = min(15, max(-15, light - midpoints[chroma > 51]))
        for channel in range(3):
            base = foreground[channel] * letter + background[channel] * (1 - letter)
            result[index + channel] = min(255, max(0, round(base + grain)))
        result[index + 3] = alpha
    return bytes(result)


def main():
    """Create one textured PNG, protecting the canonical source and leaving other assets alone."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--foreground", required=True, type=color, help="Letter color (#RGB or #RRGGBB)")
    parser.add_argument("--background", required=True, type=color, help="Painted disc color (#RGB or #RRGGBB)")
    parser.add_argument("--output", required=True, type=Path, help="Output PNG master")
    args = parser.parse_args()
    if args.output.suffix.lower() != ".png":
        parser.error("Output must be a PNG file")
    if args.output.resolve() == SOURCE:
        parser.error("Keep the canonical painted source intact; choose another output")
    dimensions = subprocess.check_output(["magick", "identify", "-format", "%wx%h", str(SOURCE)], text=True)
    pixels = subprocess.check_output(["magick", str(SOURCE), "-depth", "8", "rgba:-"])
    painted = recolor(pixels, args.foreground, args.background)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([
        "magick", "-size", dimensions, "-depth", "8", "rgba:-", "-strip",
        "-define", "png:color-type=6", str(args.output),
    ], input=painted, check=True)
    print(f"Created {args.output} ({dimensions})")


if __name__ == "__main__":
    main()
