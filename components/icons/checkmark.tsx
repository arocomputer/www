/**
 * A checkmark, for something finished. On the same 24-unit grid as Clipboard,
 * which it replaces once copied. Its path has a length of 1, so CSS can draw
 * it in with `stroke-dasharray: 1` and `stroke-dashoffset` running 1 to 0.
 */
export function Checkmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-label="Done">
      <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
    </svg>
  );
}
