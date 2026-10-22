"""Validate the downloadable font's letter coverage and usable weight variations."""

from pathlib import Path
import unittest

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


class WordmarkDownloadTests(unittest.TestCase):
    """Protect the installable artifact rather than the browser-only substitution font."""

    def setUp(self):
        """Open the generated TTF; close it after each artifact check."""
        path = Path(__file__).resolve().parents[2] / "src/assets/fonts/wordmark.ttf"
        self.font = TTFont(path)
        self.addCleanup(self.font.close)

    def test_installable_family_is_aro_font(self):
        """Font menus use the family metadata rather than the downloaded filename."""
        self.assertEqual(self.font["name"].getBestFamilyName(), "Aro Font")
        for record in self.font["name"].names:
            self.assertNotIn("Wordmark", record.toUnicode())
        self.assertEqual(self.font["name"].getDebugName(6), "AroFont-Regular")

    def test_only_logo_letters_and_space_are_encoded(self):
        """Both cases select the three drawn letters; unrelated text is not substituted."""
        self.assertIsNone(self.font.flavor)
        self.assertEqual(self.font.sfntVersion, "\x00\x01\x00\x00")
        self.assertEqual(
            self.font.getBestCmap(),
            {32: "space", 65: "a", 79: "o", 82: "r", 97: "a", 111: "o", 114: "r"},
        )
        self.assertEqual(set(self.font.getGlyphOrder()), {".notdef", "space", "a", "r", "o"})

    def test_named_weights_produce_distinct_outlines(self):
        """Regular through Bold remain real, selectable variable-font weights."""
        axis, = self.font["fvar"].axes
        self.assertEqual((axis.axisTag, axis.minValue, axis.defaultValue, axis.maxValue), ("wght", 400, 400, 700))
        styles = [
            (self.font["name"].getDebugName(instance.subfamilyNameID), instance.coordinates["wght"])
            for instance in self.font["fvar"].instances
        ]
        self.assertEqual(styles, [("Regular", 400), ("Medium", 500), ("Semibold", 600), ("Bold", 700)])
        outlines = set()
        for _, weight in styles:
            instance = instantiateVariableFont(self.font, {"wght": weight}, inplace=False)
            outlines.add(tuple(tuple(point) for point in instance["glyf"]["a"].coordinates))
            instance.close()
        self.assertEqual(len(outlines), 4)


if __name__ == "__main__":
    unittest.main()
