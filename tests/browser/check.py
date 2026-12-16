"""Check layout, the theme switch, and the font specimen against a running preview.

Requires agent-browser with Chromium installed. Uses a unique temporary session;
set BROWSER_TEST_ORIGIN for another port and AGENT_BROWSER_ARGS only if needed.
"""

import json
import os
from pathlib import Path
import subprocess
import tempfile
import uuid


ORIGIN = os.environ.get("BROWSER_TEST_ORIGIN", "http://localhost:8787").rstrip("/")
SESSION = "aro-check-" + uuid.uuid4().hex[:10]


def browser(*args):
    """Run one CLI action without a shell, raising on command or browser errors."""
    result = subprocess.run(
        ["agent-browser", "--session", SESSION, "--json", *args],
        capture_output=True, text=True, timeout=45,
    )
    if result.returncode:
        raise RuntimeError(result.stdout or result.stderr)
    reply = json.loads(result.stdout)
    if not reply.get("success"):
        raise RuntimeError(reply)
    return reply.get("data", {})


def evaluate(source):
    """Evaluate a controlled assertion or measurement in the active document."""
    return browser("eval", source).get("result")


def composed():
    """Wait until the document and its web fonts have loaded, then check for script errors."""
    browser("wait", "--fn", "document.readyState === 'complete' && document.fonts.status === 'loaded'")
    assert evaluate("window.__aroErrors") == [], "Page reported a JavaScript exception"


PAGES = ["/", "/products", "/ask", "/diffuse", "/writings",
         "/writings/when-a-save-is-really-saved", "/privacy", "/font", "/manifesto",
         "/robots", "/unsubscribe", "/ar/manifesto"]


def main():
    """Exercise regressions with isolated browser state and guaranteed cleanup."""
    with tempfile.TemporaryDirectory(prefix="aro-browser-") as directory:
        script = Path(directory) / "observe.js"
        script.write_text('''
// Record script errors without changing page behavior.
window.__aroErrors = [];
// Hold only the specimen's load promise in the controlled refresh regression.
if (new URL(location.href).searchParams.has('hold-specimen-font')) {
  const load = document.fonts.load.bind(document.fonts);
  document.fonts.load = (font, text) => {
    const ready = load(font, text);
    if (!font.includes('Aro Specimen')) return ready;
    return ready.then(fonts => new Promise(resolve => {
      window.__releaseSpecimenFont = () => resolve(fonts);
    }));
  };
}
addEventListener("error", event => {
  if (event.error) window.__aroErrors.push(event.message);
  else if (event.target instanceof HTMLScriptElement) window.__aroErrors.push(`Script failed: ${event.target.src}`);
}, true);
''')
        launch = ["open", ORIGIN + "/", "--init-script", str(script)]
        if os.environ.get("AGENT_BROWSER_ARGS"):
            launch = ["--args", os.environ["AGENT_BROWSER_ARGS"], *launch]
        try:
            browser(*launch)
            browser("set", "viewport", "320", "568")
            for path in PAGES:
                browser("open", ORIGIN + path)
                composed()
                assert evaluate("document.documentElement.scrollWidth <= innerWidth"), f"{path} overflows a 320px screen"
            print("PASS: every page fits a 320px screen")

            browser("set", "viewport", "1440", "900")
            browser("open", ORIGIN + "/")
            composed()
            dark = evaluate("getComputedStyle(document.body).backgroundColor")
            browser("click", "[data-theme-switch]")
            # The body fades between themes; compare settled colours.
            browser("wait", "--fn", "document.body.getAnimations({subtree: false}).length === 0")
            light = evaluate("getComputedStyle(document.body).backgroundColor")
            assert light != dark, "The theme switch did not change the page"
            browser("open", ORIGIN + "/privacy")
            composed()
            assert evaluate("document.documentElement.dataset.theme") == "light", "The light theme did not persist"
            assert evaluate("document.querySelector('[data-theme-switch]').getAttribute('aria-pressed')") == "true"
            assert evaluate("document.querySelector('meta[name=theme-color]').content") == "#eeefe8", "Browser chrome kept the dark colour"
            browser("click", "[data-theme-switch]")
            browser("wait", "--fn", "document.body.getAnimations({subtree: false}).length === 0")
            assert evaluate("getComputedStyle(document.body).backgroundColor") == dark, "Switching back did not restore the dark page"
            print("PASS: the theme switch applies and persists across pages")

            browser("open", ORIGIN + "/font?hold-specimen-font")
            for refresh in [False, True]:
                if refresh:
                    browser("reload")
                composed()
                browser("wait", "--fn", "typeof window.__releaseSpecimenFont === 'function'")
                assert evaluate("getComputedStyle(document.querySelector('#font-specimen')).visibility === 'hidden'"), "Specimen appeared before its font metrics were ready"
                evaluate("window.__releaseSpecimenFont()")
                browser("wait", "--fn", "!document.documentElement.hasAttribute('data-font-pending')")
                assert evaluate('''new Promise(resolve => {
                  const specimen = document.querySelector('#font-specimen');
                  const first = specimen.getBoundingClientRect().height + ':' + getComputedStyle(specimen).fontSize;
                  requestAnimationFrame(() => requestAnimationFrame(() => resolve(
                    getComputedStyle(specimen).visibility === 'visible' &&
                    specimen.scrollWidth <= specimen.clientWidth + 1 &&
                    first === specimen.getBoundingClientRect().height + ':' + getComputedStyle(specimen).fontSize
                  )));
                })'''), "Specimen changed size after becoming visible"
            print("PASS: initial load and refresh reveal the specimen after fitting its font")

            browser("open", ORIGIN + "/font")
            composed()
            browser("wait", "--fn", "!document.documentElement.hasAttribute('data-font-pending')")
            browser("wait", "--fn", "document.fonts.check('700 100px \"Aro Specimen\"', 'Hello')")
            corner = evaluate("(() => {const r = document.querySelector('.font-stage').getBoundingClientRect(); return {x: r.left + 1, y: r.top + 1};})()")
            browser("mouse", "move", str(corner["x"]), str(corner["y"]))
            browser("mouse", "down")
            browser("mouse", "up")
            assert evaluate("document.activeElement.id") == "font-specimen", "Clicking the canvas did not focus the editor"
            browser("press", "End")
            browser("press", "x")
            assert evaluate("document.querySelector('#font-specimen').value") == "x", "First typing appended to the default logo"
            browser("press", "Control+z")
            assert evaluate("document.querySelector('#font-specimen').value") == "aro", "Replacing the default broke undo"
            text = "Hello, WORLD! 123 — café Ελληνικά 中文 🎉\nAnything you want."
            browser("fill", "#font-specimen", text)
            assert evaluate("document.querySelector('#font-specimen').value") == text, "The specimen changed the original text"
            evaluate("document.querySelector('#font-specimen').setSelectionRange(2, 2)")
            browser("press", "ArrowLeft")
            assert evaluate("document.querySelector('#font-specimen').selectionStart") == 1, "Left arrow did not move the caret"
            browser("press", "ArrowRight")
            assert evaluate("document.querySelector('#font-specimen').selectionStart") == 2, "Right arrow did not move the caret"
            browser("press", "Shift+ArrowRight")
            assert evaluate("document.querySelector('#font-specimen').selectionEnd") == 3, "Shift-arrow did not extend selection"
            browser("press", "a")
            assert evaluate("document.querySelector('#font-specimen').value") == text[:2] + "a" + text[3:], "Typing did not replace the selected character"
            browser("press", "Control+z")
            assert evaluate("document.querySelector('#font-specimen').value") == text, "Native undo changed the original text"
            browser("press", "Control+a")
            browser("press", "Control+c")
            browser("press", "Backspace")
            browser("press", "Control+v")
            assert evaluate("document.querySelector('#font-specimen').value") == text, "Copy/paste did not preserve the original text"
            browser("fill", "#font-specimen", "first\nsecond")
            browser("press", "End")
            browser("press", "ArrowUp")
            assert evaluate("document.querySelector('#font-specimen').selectionStart") <= 5, "Up arrow did not reach the first line"
            browser("press", "ArrowDown")
            assert evaluate("document.querySelector('#font-specimen').selectionStart") >= 6, "Down arrow did not reach the second line"
            browser("fill", "#font-specimen", "x" * 100)
            assert evaluate("document.querySelector('#font-specimen').value.length") == 100, "The editor still limits text to 64 characters"
            browser("focus", "#font-weight")
            browser("press", "Home")
            assert evaluate("getComputedStyle(document.querySelector('#font-specimen')).fontWeight") == "400"
            browser("press", "End")
            assert evaluate("document.querySelector('#font-weight-value').value") == "700"
            print("PASS: arbitrary specimen text, caret, undo, and keyboard weights")

            for width, height in [(1440, 900), (390, 844), (320, 568), (844, 390)]:
                browser("set", "viewport", str(width), str(height))
                browser("fill", "#font-specimen", "aro" * 20 + "\nroar")
                assert evaluate("document.documentElement.scrollWidth <= innerWidth"), "Specimen overflows horizontally"
                assert evaluate("document.querySelector('#font-specimen').scrollWidth <= document.querySelector('#font-specimen').clientWidth + 1"), "Long specimen is clipped"
                assert evaluate("document.querySelector('#font-specimen').scrollHeight <= document.querySelector('#font-specimen').clientHeight + 1"), "Multiline specimen is clipped"
            browser("fill", "#font-specimen", "")
            assert evaluate("document.querySelector('#font-specimen').value === '' && !document.querySelector('#font-specimen').hasAttribute('placeholder')"), "Clearing the specimen left ghost text"
            browser("fill", "#font-specimen", "hello world " * 100)
            assert evaluate("parseFloat(getComputedStyle(document.querySelector('#font-specimen')).fontSize) >= 48"), "Long text became unreadably small"
            assert evaluate("document.querySelector('#font-specimen').scrollHeight > document.querySelector('#font-specimen').clientHeight"), "Long text has no scrolling area"
            browser("press", "Control+End")
            browser("press", "x")
            assert evaluate("document.querySelector('#font-specimen').value.endsWith(' x') && document.querySelector('#font-specimen').scrollTop > 0"), "The last line or caret is unreachable"
            browser("press", "Tab")
            assert evaluate("document.activeElement.id") == "font-weight", "The editor traps keyboard focus"
            assert evaluate("document.querySelector('a[download]').download") == "Aro.ttf", "Font download has the wrong filename"
            download = Path(directory) / "Aro.ttf"
            browser("download", "a[download]", str(download))
            assert download.read_bytes().startswith(b"\x00\x01\x00\x00"), "Download is not a TrueType font"
            assert evaluate("window.__aroErrors") == [], "Font page reported a JavaScript exception"
            print("PASS: responsive specimen fitting and the installable TTF download")
        finally:
            browser("close")


if __name__ == "__main__":
    main()
