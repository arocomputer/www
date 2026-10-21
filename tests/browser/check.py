"""Check rendered loading, footer, menu, and VIEW/BACK contracts against a running preview.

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
            for path in ["/", "/products", "/diffuse", "/privacy", "/writings"]:
                browser("open", ORIGIN + path)
                composed()
                browser("reload")
                composed()
                browser("wait", "--fn", "performance.getEntriesByType('paint').length > 0")
                timing = evaluate("({ready: window.__aroReady, paint: performance.getEntriesByType('paint')[0].startTime})")
                assert timing["ready"] <= timing["paint"], (path, timing)
            print("PASS: cached refresh presents the ready composition")

            # Both consumers retain native undo and keep links outside the editor.
            for path in ["/e", "/diffuse"]:
                browser("open", ORIGIN + path)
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
                assert evaluate("document.querySelector('[data-editable-note]').innerHTML") == original, path
                assert evaluate("getSelection().isCollapsed"), "Undo left restored text selected"
            print("PASS: shared product notes preserve native editing and undo")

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
            print("PASS: VIEW/BACK and narrow-screen keyboard navigation")

            browser("set", "media", "light", "reduced-motion")
            browser("open", ORIGIN + "/diffuse")
            composed()
            assert evaluate("getComputedStyle(document.querySelector('.aro-header-back')).transitionDuration.split(',').every(value => parseFloat(value) === 0)"), "Reduced motion still animates Back"
            print("PASS: reduced-motion header")
        finally:
            browser("close")


if __name__ == "__main__":
    main()
