"""Verify color extremes, texture/alpha preservation, and the favicon CLI's actual PNG output."""

import argparse
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from favicon import SOURCE, color, recolor

# Known-good colorways that pin the generator's exact output.
FIXTURES = Path(__file__).with_name("fixtures")


class FaviconTest(unittest.TestCase):
    """Pin the reusable generator's palette and source-preservation contracts."""

    def test_hex_colors(self):
        """Short/full hex colors work; malformed input cannot reach ImageMagick."""
        self.assertEqual(color("#aBc"), (170, 187, 204))
        self.assertEqual(color("#242420"), (36, 36, 32))
        for invalid in ("white", "#ffff", "#gggggg", "#12345678", "#fff;echo"):
            with self.subTest(invalid=invalid), self.assertRaises(argparse.ArgumentTypeError):
                color(invalid)

    def test_palettes_preserve_texture_and_alpha(self):
        """Grain survives black/white clipping and RGB extremes without changing coverage."""
        pixels = bytes([
            220, 60, 10, 255, 235, 65, 15, 255, 250, 70, 20, 255,
            235, 230, 215, 255, 245, 240, 225, 255, 255, 250, 235, 255,
            245, 240, 225, 37, 0, 0, 0, 0,
        ])
        palettes = [
            ("#000", "#fff"), ("#fff", "#000"),
            ("#f00", "#0ff"), ("#0f0", "#f0f"), ("#00f", "#ff0"),
            ("#010101", "#020202"), ("#fefefe", "#fdfdfd"),
            ("#242420", "#faf9f6"),
        ]
        for foreground, background in palettes:
            with self.subTest(foreground=foreground, background=background):
                result = recolor(pixels, color(foreground), color(background))
                self.assertEqual(result[3::4], pixels[3::4])
                self.assertGreater(len({result[i:i + 3] for i in (0, 4, 8)}), 1)
                self.assertGreater(len({result[i:i + 3] for i in (12, 16, 20)}), 1)
                self.assertEqual(tuple(result[4:7]), color(background))
                self.assertEqual(tuple(result[16:19]), color(foreground))
                self.assertEqual(result, recolor(pixels, color(foreground), color(background)))

    def test_cli_png_and_source_protection(self):
        """The real CLI preserves every alpha pixel and produces a deterministic PNG master."""
        script = Path(__file__).with_name("favicon.py")
        original = SOURCE.read_bytes()
        command = [sys.executable, str(script)]
        with tempfile.TemporaryDirectory() as directory:
            for name, foreground, background in [
                ("white.png", "#242420", "#faf9f6"),
                ("black.png", "#faf9f6", "#242420"),
            ]:
                with self.subTest(name=name):
                    output = Path(directory) / name
                    subprocess.run([*command, "--foreground", foreground, "--background", background, "--output", str(output)], check=True, capture_output=True)
                    self.assertEqual(output.read_bytes(), FIXTURES.joinpath(name).read_bytes())
                    source_alpha = subprocess.check_output(["magick", str(SOURCE), "-alpha", "extract", "-depth", "8", "gray:-"])
                    output_alpha = subprocess.check_output(["magick", str(output), "-alpha", "extract", "-depth", "8", "gray:-"])
                    self.assertEqual(source_alpha, output_alpha)
        rejected = subprocess.run([*command, "--foreground", "#000", "--background", "#fff", "--output", str(SOURCE)], capture_output=True)
        self.assertEqual(rejected.returncode, 2)
        self.assertEqual(SOURCE.read_bytes(), original)


if __name__ == "__main__":
    unittest.main()
