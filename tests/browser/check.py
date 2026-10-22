"""Check loading, navigation, layout, and editable wordmark behavior against a running preview.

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
    """Wait for the page's actual readiness gate, not just network or DOM events."""
    browser("wait", "--fn", "window.__aroReady > 0")
    assert evaluate("window.__aroErrors") == [], "Page reported a JavaScript exception"


def main():
    """Exercise regressions with isolated browser state and guaranteed cleanup."""
    with tempfile.TemporaryDirectory(prefix="aro-browser-") as directory:
        script = Path(directory) / "observe.js"
        script.write_text('''
// Observe production readiness without changing its timing or behavior.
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
new MutationObserver(() => {
  if (document.querySelector("#aro-page-ready") && !document.documentElement.hasAttribute("data-artwork-pending")) {
    window.__aroReady ??= performance.now();
  }
}).observe(document, {subtree: true, childList: true, attributes: true});
''')
        launch = ["open", ORIGIN + "/", "--init-script", str(script)]
        if os.environ.get("AGENT_BROWSER_ARGS"):
            launch = ["--args", os.environ["AGENT_BROWSER_ARGS"], *launch]
        try:
            browser(*launch)
            # The shared gate must release before first paint on a cached refresh.
            for path in ["/", "/products", "/ask", "/diffuse", "/search", "/tap", "/aft", "/privacy", "/writings"]:
                browser("open", ORIGIN + path)
                composed()
                browser("reload")
                composed()
                browser("wait", "--fn", "performance.getEntriesByType('paint').length > 0")
                timing = evaluate("({ready: window.__aroReady, paint: performance.getEntriesByType('paint')[0].startTime})")
                assert timing["ready"] <= timing["paint"], (path, timing)
            print("PASS: cached refresh presents the ready composition")

            # The product note retains native undo and keeps links outside the editor.
            browser("open", ORIGIN + "/diffuse")
            composed()
            original = evaluate("document.querySelector('[data-editable-note]').innerHTML")
            assert evaluate("!document.querySelector('.product-resources a').isContentEditable")
            evaluate('''(() => {
              const note = document.querySelector('[data-editable-note]');
              note.focus();
              const range = document.createRange();
              range.selectNodeContents(note.querySelector('p'));
              range.collapse(false);
              const selection = getSelection();
              selection.removeAllRanges();
              selection.addRange(range);
              document.execCommand('insertText', false, ' Temporary edit');
            })()''')
            assert evaluate("document.querySelector('[data-editable-note]').innerHTML") != original
            browser("press", "Control+z")
            assert evaluate("document.querySelector('[data-editable-note]').innerHTML") == original
            assert evaluate("getSelection().isCollapsed"), "Undo left restored text selected"
            print("PASS: product note preserves native editing and undo")

            browser("set", "viewport", "402", "760")
            browser("open", ORIGIN + "/")
            composed()
            assert evaluate('''(() => {
              const footer = document.querySelector('.home-footer').getBoundingClientRect();
              const panel = document.querySelector('.home-panel').getBoundingClientRect();
              return document.documentElement.scrollHeight <= innerHeight + 1 &&
                footer.bottom <= innerHeight - 11 && footer.top >= panel.bottom;
            })()'''), "The mobile footer requires unnecessary scrolling or overlaps the essay"
            browser("set", "viewport", "320", "568")
            assert evaluate("document.documentElement.scrollWidth <= innerWidth"), "Short phone overflows horizontally"
            browser("eval", "scrollTo(0, document.documentElement.scrollHeight)")
            assert evaluate("document.querySelector('.home-footer').getBoundingClientRect().bottom <= innerHeight + 1"), "Short phone cannot reach footer"
            print("PASS: mobile footer fits, and short screens retain access")

            browser("set", "viewport", "390", "844")
            browser("open", ORIGIN + "/products")
            composed()
            browser("click", '.software-product[href="/diffuse"]')
            browser("wait", "--url", "**/diffuse")
            composed()
            browser("wait", "700")  # Allow the deliberate product slide to finish.
            assert evaluate("document.documentElement.dataset.productTransition === 'enter'"), "VIEW lost its slide"
            assert evaluate("document.querySelector('img[data-transition-image]').naturalWidth > 0"), "VIEW revealed missing artwork"
            browser("set", "viewport", "320", "700")
            browser("click", ".aro-menu-toggle")
            browser("wait", "250")
            assert evaluate('''(() => {
              const mark = document.querySelector('.aro-header-mark');
              const back = document.querySelector('.aro-header-back').getBoundingClientRect();
              const nav = document.querySelector('#aro-main-navigation');
              return mark.inert && !nav.inert && back.right <= nav.getBoundingClientRect().left - 3;
            })()'''), "Expanded mobile navigation crowds Back or leaves hidden controls active"
            browser("press", "Escape")
            browser("wait", "250")
            assert evaluate("!document.querySelector('.aro-header-mark').inert && document.querySelector('#aro-main-navigation').inert"), "Escape did not restore the header"
            browser("click", ".aro-header-back")
            browser("wait", "--url", "**/products*")
            composed()
            browser("wait", "700")
            assert evaluate("document.documentElement.dataset.productTransition === 'leave'"), "BACK lost its reverse slide"
            assert evaluate('''(() => {
              const product = document.querySelector('#diffuse .software-product').getBoundingClientRect();
              return location.hash === '#diffuse' && product.left >= 0 && product.right <= innerWidth;
            })()'''), "BACK did not return to Diffuse's gallery position"
            print("PASS: VIEW/BACK and narrow-screen keyboard navigation")

            browser("set", "media", "light", "reduced-motion")
            browser("open", ORIGIN + "/diffuse")
            composed()
            assert evaluate("getComputedStyle(document.querySelector('.aro-header-back')).transitionDuration.split(',').every(value => parseFloat(value) === 0)"), "Reduced motion still animates Back"
            print("PASS: reduced-motion header")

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
            browser("click", ".font-theme")
            assert evaluate("document.querySelector('.font-theme').getAttribute('aria-pressed')") == "true"
            assert evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(25, 25, 25)"
            browser("click", ".font-theme")
            assert evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(250, 249, 246)"
            print("PASS: arbitrary specimen text, caret, undo, keyboard weights, and canvas themes")

            for width, height in [(1440, 900), (390, 844), (320, 568), (844, 390)]:
                browser("set", "viewport", str(width), str(height))
                browser("fill", "#font-specimen", "aro" * 20 + "\nroar")
                assert evaluate("document.documentElement.scrollWidth <= innerWidth"), "Specimen overflows horizontally"
                assert evaluate("document.querySelector('.font-footer').getBoundingClientRect().bottom <= innerHeight"), "Specimen controls fall below the viewport"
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
            assert evaluate("document.querySelector('.font-download').download") == "Aro.ttf", "Font download has the wrong filename"
            download = Path(directory) / "Aro.ttf"
            browser("download", ".font-download", str(download))
            assert download.read_bytes().startswith(b"\x00\x01\x00\x00"), "Download is not a TrueType font"
            assert evaluate("window.__aroErrors") == [], "Font page reported a JavaScript exception"
            print("PASS: responsive specimen fitting and the installable TTF download")
        finally:
            browser("close")


if __name__ == "__main__":
    main()
