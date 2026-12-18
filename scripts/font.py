"""Build Aro Font, the wordmark's three letters as a variable font.

The letters are drawn here from the wordmark's own geometry
(app/assets/wordmark), with every stroke's thickness scaled by one factor, so
a light master and the wordmark itself interpolate into a weight axis from
Regular (400) to Bold (700). Bold is the wordmark exactly.

It writes three files, which are committed; run it again only when the
letters change:

- public/aro.ttf: the installable font. A, R and O in either case type the
  three letters; it leaves other text alone.
- app/font/specimen.woff2: the same font for /font, where every printable
  character becomes one of the three letters, picked by a hash of the
  character, so each character always makes the same letter.
- app/font/specimen.json: how many characters the specimen maps, for the
  page's count of combinations.

It needs fontTools and Brotli, which the site doesn't otherwise use:

    python3 -m venv /tmp/font && /tmp/font/bin/pip install fonttools brotli
    /tmp/font/bin/python scripts/font.py
"""

from copy import deepcopy
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import json

from fontTools.designspaceLib import (
    AxisDescriptor,
    DesignSpaceDocument,
    SourceDescriptor,
)
from fontTools.fontBuilder import FontBuilder
from fontTools.otlLib.builder import buildStatTable
from fontTools.pens.cu2quPen import Cu2QuMultiPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
from fontTools.ttLib.tables._f_v_a_r import NamedInstance
from fontTools.varLib import build

ROOT = Path(__file__).resolve().parents[1]
SCALE = 7
LIGHT = 0.6
BEARINGS = {"A": (2, 4), "r": (4, 2), "o": (2, 2)}
WIDTHS = {"A": 88, "r": 50, "o": 76.4}
STYLES = ((400, "Regular"), (500, "Medium"), (600, "Semibold"), (700, "Bold"))
KAPPA = 0.5523


def letter_a(pen, t):
    """The A: two legs with a flat top, a crossbar, and a triangular counter."""
    foot, apex = 16.55 * t, 13 * t
    bar_mid, bar = 74.5, 14.5 * t
    top, bottom = bar_mid - bar / 2, bar_mid + bar / 2
    slope = (44 - apex / 2) / 100

    def inner_left(y):
        return foot + slope * (100 - y)

    def inner_right(y):
        return 88 - foot - slope * (100 - y)

    pen.moveTo((0, 100))
    for point in (
        (44 - apex / 2, 0),
        (44 + apex / 2, 0),
        (88, 100),
        (88 - foot, 100),
        (inner_right(bottom), bottom),
        (inner_left(bottom), bottom),
        (foot, 100),
    ):
        pen.lineTo(point)
    pen.closePath()
    peak = 100 - (88 - 2 * foot) / (2 * slope)
    pen.moveTo((inner_left(top), top))
    pen.lineTo((inner_right(top), top))
    pen.lineTo((44, peak))
    pen.closePath()


def letter_r(pen, t):
    """The r: a stem and an arm, joined inside by a quarter round."""
    stem, arm, round_ = 16 * t, 14.5 * t, 14
    under = 26 + arm
    pen.moveTo((0, 100))
    pen.lineTo((0, 26))
    pen.lineTo((50, 26))
    pen.lineTo((50, under))
    pen.lineTo((stem + round_, under))
    pen.curveTo(
        (stem + round_ * (1 - KAPPA), under),
        (stem, under + round_ * (1 - KAPPA)),
        (stem, under + round_),
    )
    pen.lineTo((stem, 100))
    pen.closePath()


def ellipse(pen, cx, cy, rx, ry, clockwise):
    """An ellipse as four cubic quarters, starting at its left."""
    kx, ky = rx * KAPPA, ry * KAPPA
    s = -1 if clockwise else 1
    pen.moveTo((cx - rx, cy))
    pen.curveTo((cx - rx, cy + s * ky), (cx - kx, cy + s * ry), (cx, cy + s * ry))
    pen.curveTo((cx + kx, cy + s * ry), (cx + rx, cy + s * ky), (cx + rx, cy))
    pen.curveTo((cx + rx, cy - s * ky), (cx + kx, cy - s * ry), (cx, cy - s * ry))
    pen.curveTo((cx - kx, cy - s * ry), (cx - rx, cy - s * ky), (cx - rx, cy))
    pen.closePath()


def letter_o(pen, t):
    """The o: a circle, a little below the baseline, with an oval counter."""
    radius = 38.2
    ellipse(pen, radius, 63, radius, radius, clockwise=True)
    ellipse(pen, radius, 63, radius - 16.5 * t, radius - 14.5 * t, clockwise=False)


DRAW = {"A": letter_a, "r": letter_r, "o": letter_o}


def masters():
    """Both masters' glyphs, converted to quadratics together so they stay compatible."""
    drawn = [{}, {}]
    for name, draw in DRAW.items():
        recordings = []
        for t in (LIGHT, 1):
            recording = RecordingPen()
            left = BEARINGS[name][0]
            draw(TransformPen(recording, (SCALE, 0, 0, -SCALE, SCALE * left, SCALE * 100)), t)
            recordings.append(recording.value)
        pens = [TTGlyphPen(None), TTGlyphPen(None)]
        converter = Cu2QuMultiPen(pens, max_err=0.5, reverse_direction=True)
        for operations in zip(*recordings, strict=True):
            command = operations[0][0]
            if command == "closePath":
                converter.closePath()
            else:
                getattr(converter, command)([operation[1] for operation in operations])
        for master, pen in zip(drawn, pens):
            master[name] = pen.glyph()
    return drawn


def save_master(glyphs, weight, destination):
    """Write one master as a static TTF, with the wordmark's spacing and metrics."""
    builder = FontBuilder(1000, isTTF=True)
    builder.setupGlyphOrder([".notdef", "space", "A", "r", "o"])
    builder.setupCharacterMap(
        {32: "space", 65: "A", 97: "A", 82: "r", 114: "r", 79: "o", 111: "o"}
    )
    glyphs = {**glyphs, ".notdef": TTGlyphPen(None).glyph(), "space": TTGlyphPen(None).glyph()}
    builder.setupGlyf(glyphs)
    metrics = {".notdef": (600, 0), "space": (280, 0)}
    for name, (left, right) in BEARINGS.items():
        metrics[name] = (round(SCALE * (left + WIDTHS[name] + right)), SCALE * left)
    builder.setupHorizontalMetrics(metrics)
    builder.setupHorizontalHeader(ascent=750, descent=-50)
    style = "Regular" if weight == 400 else "Bold"
    builder.setupNameTable(
        {
            "familyName": "Aro Font",
            "styleName": style,
            "uniqueFontIdentifier": f"AroFont-{style}-3.0",
            "fullName": f"Aro Font {style}",
            "psName": f"AroFont-{style}",
            "version": "Version 3.000",
            "copyright": "Aro Computer Co.",
        }
    )
    builder.setupOS2(
        version=4,
        sTypoAscender=750,
        sTypoDescender=-50,
        sTypoLineGap=0,
        usWinAscent=750,
        usWinDescent=50,
        sxHeight=SCALE * 74,
        sCapHeight=SCALE * 100,
        usWeightClass=weight,
        fsSelection=0x80 | (0x40 if weight == 400 else 0x20),
    )
    builder.setupPost()
    builder.font["head"].macStyle = 0 if weight == 400 else 1
    builder.font["head"].created = builder.font["head"].modified = 3875212800
    builder.font.recalcTimestamp = False
    builder.save(destination)


def variable():
    """The two masters as one variable font on a wght axis, Bold by default."""
    design = DesignSpaceDocument()
    axis = AxisDescriptor()
    axis.name, axis.tag = "Weight", "wght"
    axis.minimum, axis.default, axis.maximum = 400, 700, 700
    design.addAxis(axis)
    with TemporaryDirectory() as directory:
        for glyphs, weight in zip(masters(), (400, 700)):
            path = Path(directory) / f"{weight}.ttf"
            save_master(glyphs, weight, path)
            source = SourceDescriptor()
            source.path, source.name = str(path), str(weight)
            source.location = {"Weight": weight}
            design.addSource(source)
        font, _, _ = build(design)
    for weight, name in STYLES:
        instance = NamedInstance()
        instance.subfamilyNameID = font["name"].addName(name)
        instance.coordinates = {"wght": weight}
        font["fvar"].instances.append(instance)
    buildStatTable(
        font,
        [
            {
                "tag": "wght",
                "name": "Weight",
                "values": [
                    {"value": weight, "name": name, "flags": 2 if weight == 700 else 0}
                    for weight, name in STYLES
                ],
            }
        ],
    )
    font.recalcTimestamp = False
    return font


def specimen(font):
    """Map every printable character to a letter; return the font and how many choose freely."""
    font = deepcopy(font)
    mapping, keys = {}, set()
    for code in range(0x110000):
        char = chr(code)
        if char.isspace():
            mapping[code] = "space"
        elif char.isprintable():
            key = char.lower()
            if key in ("a", "r", "o"):
                mapping[code] = {"a": "A", "r": "r", "o": "o"}[key]
            else:
                keys.add(key)
                mapping[code] = "Aro"[sha256(key.encode()).digest()[0] % 3]
    # Format 12 reaches past the Basic Multilingual Plane.
    table = CmapSubtable.newSubtable(12)
    table.platformID, table.platEncID, table.language = 3, 10, 0
    table.cmap = mapping
    font["cmap"].tables = [table]
    font["glyf"][".notdef"] = deepcopy(font["glyf"]["o"])
    font["hmtx"].metrics[".notdef"] = font["hmtx"].metrics["o"]
    font["gvar"].variations[".notdef"] = deepcopy(font["gvar"].variations["o"])
    for record in font["name"].names:
        record.string = (
            record.toUnicode().replace("Aro Font", "Aro Specimen").replace("AroFont", "AroSpecimen")
        )
    font.flavor = "woff2"
    return font, len(keys)


def main():
    font = variable()
    font.save(ROOT / "public/aro.ttf")
    web, count = specimen(font)
    web.save(ROOT / "app/font/specimen.woff2")
    (ROOT / "app/font/specimen.json").write_text(
        json.dumps({"characters": count}, indent=2) + "\n"
    )
    print(f"public/aro.ttf, app/font/specimen.woff2: {count} characters")


if __name__ == "__main__":
    main()
