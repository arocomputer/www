"""Record a real, offline terminal walkthrough for the homepage replay.

Usage: python3 scripts/sub/e/capture-menus.py /path/to/e
Uses e's isolated PTY harness; no model request or tool execution is submitted.
"""
import importlib.util
import json
from pathlib import Path
import sys
import tempfile


def main():
    """Capture typed commands and picker navigation as timed terminal-cell frames."""
    root = Path(sys.argv[1]).resolve()
    sys.path.insert(0, str(root / "tests/ui"))
    spec = importlib.util.spec_from_file_location("demo_harness", root / "tests/ui/run.py")
    harness = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(harness)
    out = Path(tempfile.mkdtemp(prefix="e-demo-")).resolve()
    steps = [(1.2, "/"), (1.8, "s"), (.2, "e"), (.2, "t"), (.2, "t"), (.2, "i"), (.2, "n"), (.2, "g"), (.2, "s"), (.7, "\r"),
             (2, "\x1b[B"), (.6, "\x1b[B"), (.6, "\x1b[B"), (1.4, "\x1b"), (.6, "/"),
             (.8, "m"), (.2, "o"), (.2, "d"), (.2, "e"), (.2, "l"), (.2, "s"), (.6, "\r"),
             (2.4, "\x1b"), (.6, "\x15"), (.4, "")]
    prompt = "Explain how this project is organized."
    steps += [(.065, char) for char in prompt]
    steps += [(2.8, "")]
    # Reuse the fullscreen configuration, without the tool-test readiness markers.
    harness.WAIT_FOR = {}
    folder = harness.capture("tool-tree", steps, out, 1)
    frames = []
    for i, (duration, _) in enumerate(steps):
        screen = harness.replay(folder / f"{i:02d}.raw", 100, 30)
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
        frames.append({"duration": round(duration * 1000), "rows": rows})
    text = "\n".join("".join(span["text"] for span in row) for frame in frames for row in frame["rows"])
    assert "Settings" in text and "Models" in text and prompt in text
    target = Path(__file__).resolve().parents[3] / "src/app/(sub)/e/_data/terminal-menu-demo.json"
    target.write_text(json.dumps(frames, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"Saved {len(frames)} frames; raw evidence: {folder}")


if __name__ == "__main__":
    main()
