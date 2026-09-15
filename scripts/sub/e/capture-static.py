"""Capture e's real command and settings panels for the website.

Usage: python3 scripts/sub/e/capture-static.py /path/to/e
The e checkout needs target/debug/e and pyte. The shared harness supplies an
isolated home and workspace. No model prompt or tool execution is requested.
"""
import importlib.util
import json
from pathlib import Path
import sys
import tempfile


def main():
    """Capture panels through e's PTY helper, preserving their terminal cells."""
    root = Path(sys.argv[1]).resolve()
    sys.path.insert(0, str(root / "tests/ui"))
    spec = importlib.util.spec_from_file_location("e_capture", root / "tests/ui/run.py")
    harness = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(harness)
    # e canonicalizes trusted paths; macOS aliases /var to /private/var.
    out = Path(tempfile.mkdtemp(prefix="e-website-capture-")).resolve()
    folder = harness.capture("tui-mode", [
        (0.8, "/"), (0.4, "\x1b\x15/settings\r"), (0.5, ""),
    ], out, 1)
    frames = []
    for index, name in [(1, "Commands"), (2, "Settings")]:
        screen = harness.replay(folder / f"{index:02d}.raw", 100, 30)
        assert name in "\n".join(screen.display), f"Missing {name} panel"
        rows = []
        for y in range(screen.lines):
            spans = []
            for x in range(screen.columns):
                cell = screen.buffer[y][x]
                style = {"fg": cell.fg, "bold": cell.bold, "italic": cell.italics}
                if spans and all(spans[-1][key] == value for key, value in style.items()):
                    spans[-1]["text"] += cell.data
                else:
                    spans.append({"text": cell.data, **style})
            rows.append(spans)
        while rows and not "".join(span["text"] for span in rows[-1]).strip():
            rows.pop()
        frames.append({"name": name, "rows": rows})
    target = Path(__file__).resolve().parents[3] / "src/app/(sub)/e/_data/terminal-frames.json"
    target.write_text(json.dumps(frames, ensure_ascii=False, indent=2) + "\n")
    print(f"Saved {len(frames)} panels; raw captures: {out}")


if __name__ == "__main__":
    main()
