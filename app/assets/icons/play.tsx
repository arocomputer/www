/**
 * Play: a solid triangle, its corners rounded like the lines of `Zoom`, which
 * it sits beside, and over the same square. One shape with no stroke: the
 * resting colour is see-through, so a stroke would show over the fill. Pair
 * with `Pause`.
 */
export function Play({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden
    >
      <path d="M2.75 2.25a.75.75 0 0 1 1.136-.643l6.25 3.75a.75.75 0 0 1 0 1.286l-6.25 3.75A.75.75 0 0 1 2.75 9.75Z" />
    </svg>
  );
}
