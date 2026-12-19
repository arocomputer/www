"""Split Inter into the part every page needs and the rest.

Inter's own variable font is 352 KB, most of it Greek, Cyrillic, Vietnamese
and weights the site never sets. This writes two files, which are committed:

- app/assets/fonts/inter.woff2: Latin and common punctuation. Every page
  loads it.
- app/assets/fonts/rest.woff2: Inter's other characters. A browser fetches it
  only when a page shows one of them, by the `unicode-range` in
  app/layout.tsx. Change CORE here and that range together.

Both keep the weights 400 to 700, the optical sizes, and only the features
the site uses. Run it again for a new version of Inter or another feature,
with the path to InterVariable.woff2 from github.com/rsms/inter's release:

    uv run --with fonttools --with brotli scripts/inter.py InterVariable.woff2
"""

from io import BytesIO
from pathlib import Path
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

FONTS = Path(__file__).resolve().parent.parent / "app/assets/fonts"
CORE = (
    "0-FF,131,152-153,2BB-2BC,2C6,2DA,2DC,2000-206F,20AC,2122,"
    "2190-2193,2212,2215,2318,FEFF,FFFD"
)
FEATURES = "calt ccmp kern mark mkmk locl case tnum ss01 cv11".split()


def cut(source, characters, name):
    options = subset.Options()
    options.layout_features = FEATURES
    options.notdef_outline = True
    font = TTFont(source)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=characters)
    subsetter.subset(font)
    # The weights can only be cut from a font read afresh.
    font.flavor = None
    whole = BytesIO()
    font.save(whole)
    font = instancer.instantiateVariableFont(TTFont(whole), {"wght": (400, 700)})
    font.flavor = "woff2"
    font.save(FONTS / name)
    print(f"{name}: {len(characters)} characters, {(FONTS / name).stat().st_size} bytes")


def main():
    source = sys.argv[1]
    every = set(TTFont(source).getBestCmap())
    core = every & set(subset.parse_unicodes(CORE))
    cut(source, core, "inter.woff2")
    cut(source, every - core, "rest.woff2")


if __name__ == "__main__":
    main()
