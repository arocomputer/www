import "./search.css";

/**
 * Opens or closes a search dialog (`change`) as its pill growing into it or
 * the dialog shrinking back (search.css), where the browser can and motion
 * is welcome; otherwise it just happens. Mark the pill and the dialog right
 * after it with `data-search`.
 */
export function moveSearch(change: () => void) {
  if (
    document.startViewTransition &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(change);
  } else change();
}
