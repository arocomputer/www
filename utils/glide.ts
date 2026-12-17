/** Ease to a section or the top of the page. Hand control back on any manual scroll. */
export function glide(heading: HTMLElement | null, crossGuide = false) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  heading?.removeAttribute("data-arrived");
  const margin = heading
    ? parseFloat(getComputedStyle(heading).scrollMarginTop)
    : 0;
  const top = heading
    ? scrollY + heading.getBoundingClientRect().top - margin
    : 0;
  const end = Math.max(
    0,
    Math.min(top, document.documentElement.scrollHeight - innerHeight),
  );
  const start = crossGuide ? Math.max(0, end - innerHeight * 0.7) : scrollY;
  const distance = end - start;
  const duration = Math.min(640, 230 + Math.sqrt(Math.abs(distance)) * 7);

  const finish = () => {
    // The entrance can shift the heading a few pixels while scrolling.
    if (heading) {
      heading.scrollIntoView({ behavior: "instant" });
      heading.querySelector("a")?.focus({ preventScroll: true });
      heading.dataset.arrived = "";
    } else window.scrollTo(0, 0);
  };
  if (reduced || Math.abs(distance) < 2) {
    finish();
    return;
  }

  const controller = new AbortController();
  const cancel = () => controller.abort();
  for (const event of [
    "wheel",
    "touchstart",
    "pointerdown",
    "keydown",
    "popstate",
  ]) {
    window.addEventListener(event, cancel, {
      passive: true,
      signal: controller.signal,
    });
  }
  const started = performance.now();
  const step = (now: number) => {
    if (controller.signal.aborted) return;
    const t = Math.max(0, (now - started) / duration);
    if (t >= 1) {
      cancel();
      finish();
      return;
    }
    const eased = t * t * (3 - 2 * t);
    window.scrollTo(0, start + distance * eased);
    requestAnimationFrame(step);
  };
  window.scrollTo(0, start);
  requestAnimationFrame(step);
  return cancel;
}
