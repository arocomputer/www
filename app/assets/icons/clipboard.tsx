/**
 * Two equal rounded squares, one behind the other, for copying something to
 * the clipboard. Drawn on a 24-unit grid for a stroke of about 1.5: the back
 * square shows only its top-left, and stops the same 2 units short of the
 * front square at both ends, so the two read as layered rather than joined.
 */
export function Clipboard({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8" y="8" width="13" height="13" rx="3" />
      <path d="M16 6V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3" />
    </svg>
  );
}
