"""Build Aro's web fonts, installable wordmark, and vectors from drawn masters."""

from copy import deepcopy
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import unicodedata

from fontTools.designspaceLib import (
    AxisDescriptor,
    DesignSpaceDocument,
    SourceDescriptor,
)
from fontTools.fontBuilder import FontBuilder
from fontTools.otlLib.builder import buildStatTable
from fontTools.pens.cu2quPen import Cu2QuMultiPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib.tables._f_v_a_r import NamedInstance
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
from fontTools.varLib import build

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "src/assets"
GLYPHS = [".notdef", "space", "a", "r", "o"]
SOURCE = json.loads((Path(__file__).with_name("wordmark.json")).read_text())
SCALE = SOURCE["drawingScale"]
STYLES = ((400, "Regular"), (500, "Medium"), (600, "Semibold"), (700, "Bold"))


def recorded_outline(path, left, reverse_counter=False):
    """Normalize SVG coordinates to font units and give counters opposite winding."""
    recording = RecordingPen()
    transformed = TransformPen(
        recording, (SCALE, 0, 0, -SCALE, SCALE * left, SCALE * SOURCE["baseline"])
    )
    for index, contour in enumerate(filter(str.strip, path.split("Z"))):
        pen = (
            ReverseContourPen(transformed) if reverse_counter and index else transformed
        )
        parse_path(contour + "Z", pen)
    return recording.value


def compatible_glyphs():
    """Convert both cubic masters together so every weight interpolates cleanly."""
    masters = [{}, {}]
    for name in ("a", "r", "o"):
        drawings = [master["glyphs"][name] for master in SOURCE["masters"]]
        outlines = [
            recorded_outline(glyph["path"], glyph["left"], name == "o")
            for glyph in drawings
        ]
        pens = [TTGlyphPen(None), TTGlyphPen(None)]
        converter = Cu2QuMultiPen(pens, max_err=0.5, reverse_direction=True)
        for operations in zip(*outlines, strict=True):
            command = operations[0][0]
            assert command == operations[1][0], "Masters must share contour topology"
            if command in ("closePath", "endPath"):
                getattr(converter, command)()
            else:
                getattr(converter, command)([operation[1] for operation in operations])
        for master, pen in zip(masters, pens):
            # Ties-to-even rounding preserves the o's mirrored half-unit controls.
            master[name] = pen.glyph(round=round) if name == "o" else pen.glyph()
    return masters


def save_master(glyphs, master, destination):
    """Write a master with its drawn sidebearings, optical overshoot, and line metrics."""
    weight = master["weight"]
    builder = FontBuilder(SOURCE["unitsPerEm"], isTTF=True)
    builder.setupGlyphOrder(GLYPHS)
    builder.setupCharacterMap({32: "space", 97: "a", 114: "r", 111: "o"})
    glyphs.update({name: TTGlyphPen(None).glyph() for name in (".notdef", "space")})
    builder.setupGlyf(glyphs)
    metrics = {".notdef": (600, 0), "space": (280, 0)}
    for name, glyph in master["glyphs"].items():
        metrics[name] = (
            SCALE * (glyph["width"] + glyph["left"] + glyph["right"]),
            SCALE * glyph["left"],
        )
    builder.setupHorizontalMetrics(metrics)
    ascent, descent = SCALE * SOURCE["baseline"], -SCALE * SOURCE["overshoot"]
    builder.setupHorizontalHeader(ascent=ascent, descent=descent)
    style = master["name"]
    builder.setupNameTable(
        {
            "familyName": "Aro Wordmark",
            "styleName": style,
            "uniqueFontIdentifier": f"AroWordmark-{style}-2.0",
            "fullName": f"Aro Wordmark {style}",
            "psName": f"AroWordmark-{style}",
            "version": "Version 2.000",
        }
    )
    builder.setupOS2(
        version=4,
        sTypoAscender=ascent,
        sTypoDescender=descent,
        usWinAscent=ascent,
        usWinDescent=-descent,
        sxHeight=SCALE * SOURCE["xHeight"],
        sCapHeight=SCALE * SOURCE["xHeight"],
        usWeightClass=weight,
        fsSelection=0x80 | (0x40 if weight == 400 else 0x20),
    )
    builder.setupPost()
    builder.setupMaxp()
    builder.font["head"].macStyle = 0 if weight == 400 else 1
    builder.font["head"].created = builder.font["head"].modified = 3875212800
    builder.font.recalcTimestamp = False
    builder.save(destination)


def export_svg(master):
    """Keep the vector export synchronized with the font's bold master."""
    offset = 0
    paths = []
    for glyph in master["glyphs"].values():
        paths.append(
            f'<path transform="translate({offset + glyph["left"]} 0)" '
            f'fill-rule="evenodd" d="{glyph["path"]}"/>'
        )
        offset += glyph["width"] + glyph["left"] + glyph["right"]
    height = SOURCE["baseline"] + SOURCE["overshoot"]
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {offset} {height}" fill="currentColor">\n'
    svg += (
        "  <!-- Generated by scripts/assets/wordmark.py; edit wordmark.json. -->\n"
    )
    svg += "\n".join("  " + path for path in paths) + "\n</svg>\n"
    (ASSETS / "brand/wordmark.svg").write_text(svg)
    for name in ("wordmark.svg", "lockup.svg"):
        (ROOT / "public" / name).write_text(svg)


def export_download(wordmark):
    """Export Aro Font as an installable variable TTF with three logo letters and space."""
    font = deepcopy(wordmark)
    font.flavor = None
    for record in font["name"].names:
        record.string = (
            record.toUnicode().replace("Aro Wordmark", "Aro Font")
            .replace("AroWordmark", "AroFont")
        )
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap.update({65: "a", 82: "r", 79: "o"})
    font.save(ASSETS / "fonts/wordmark.ttf")


def export_specimen(wordmark):
    """Alias printable Unicode to stable logo shapes; count independent substitution choices."""
    font = deepcopy(wordmark)
    characters = [
        chr(code) for code in range(0x110000)
        if chr(code).isprintable() or chr(code).isspace()
    ]
    keys = {char.lower() for char in characters if not char.isspace()} - set("aro")
    mapping = {}
    for char in characters:
        key = char.lower()
        if char.isspace():
            mapping[ord(char)] = "space"
        elif key in ("a", "r", "o"):
            mapping[ord(char)] = key
        else:
            mapping[ord(char)] = "aro"[sha256(key.encode()).digest()[0] % 3]
    # Format 12 supports the full Unicode repertoire without the BMP table's size limit.
    table = CmapSubtable.newSubtable(12)
    table.platformID, table.platEncID, table.language = 3, 10, 0
    table.cmap = mapping
    font["cmap"].tables = [table]
    # Unassigned/newer characters still produce a logo shape instead of a missing box.
    font["glyf"][".notdef"] = deepcopy(font["glyf"]["o"])
    font["hmtx"].metrics[".notdef"] = font["hmtx"].metrics["o"]
    font["gvar"].variations[".notdef"] = deepcopy(font["gvar"].variations["o"])
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = (
                record.toUnicode().replace("Aro Wordmark", "Aro Specimen")
                .replace("AroWordmark", "AroSpecimen")
            )
    font.save(ASSETS / "fonts/specimen.woff2")
    (ASSETS / "fonts/specimen.json").write_text(
        json.dumps({
            "base": 3,
            "exponent": len(keys),
            "unicodeVersion": unicodedata.unidata_version,
        }, indent=2) + "\n"
    )


def main():
    """Emit web fonts, an installable TTF, specimen count, and synchronized vectors."""
    design = DesignSpaceDocument()
    axis = AxisDescriptor()
    axis.name, axis.tag = "Weight", "wght"
    axis.minimum, axis.default, axis.maximum = 400, 400, 700
    axis.map = [tuple(pair) for pair in SOURCE["weightMap"]]
    design.addAxis(axis)
    with TemporaryDirectory() as directory:
        for glyphs, master in zip(compatible_glyphs(), SOURCE["masters"]):
            weight = master["weight"]
            destination = Path(directory) / f"{weight}.ttf"
            save_master(glyphs, master, destination)
            source = SourceDescriptor()
            source.path, source.name = str(destination), str(weight)
            source.location = {"Weight": master["stem"]}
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
                        {
                            "value": weight,
                            "name": name,
                            "flags": 2 if weight == 400 else 0,
                        }
                        for weight, name in STYLES
                    ],
                }
            ],
        )
        font.flavor = "woff2"
        font.recalcTimestamp = False
        destination = ASSETS / "fonts/wordmark.woff2"
        destination.parent.mkdir(exist_ok=True)
        font.save(destination)
        export_download(font)
        export_specimen(font)
        print(destination.relative_to(ROOT))
    export_svg(SOURCE["masters"][-1])


if __name__ == "__main__":
    main()
