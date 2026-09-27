/**
 * FAQ answers slide open and closed: a question's height animates between its
 * summary alone and its full answer, so the rule beneath it moves smoothly in
 * every browser. Only the height moves; the answer text is left as it is.
 * Clicking again mid-slide reverses from where it stands, and reduced motion
 * keeps the native instant toggle. A drag that selects text never reaches
 * here: disclosures.ts stops that click first.
 */
const DURATION = 300;
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const slides = new WeakMap<HTMLDetailsElement, Animation>();

document.addEventListener("click", (event) => {
  if (event.defaultPrevented) return;
  const summary =
    event.target instanceof Element
      ? event.target.closest(".e-faq summary")
      : null;
  const details = summary?.parentElement;
  if (
    !summary ||
    !(details instanceof HTMLDetailsElement) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  event.preventDefault();

  const from = details.offsetHeight;
  slides.get(details)?.cancel();
  const closing = details.open && details.dataset.closing === undefined;
  const borders = details.offsetHeight - details.clientHeight;
  let to: number;
  if (closing) {
    details.dataset.closing = "";
    to = summary.getBoundingClientRect().height + borders;
  } else {
    delete details.dataset.closing;
    details.open = true;
    to = details.offsetHeight;
  }

  details.style.overflow = "hidden";
  const slide = details.animate(
    { height: [`${from}px`, `${to}px`] },
    { duration: DURATION, easing: EASING },
  );
  slides.set(details, slide);
  slide.onfinish = () => {
    if (closing) details.open = false;
    delete details.dataset.closing;
    details.style.overflow = "";
    slides.delete(details);
  };
});
