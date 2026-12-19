/**
 * Play: a solid triangle, its corners rounded like the lines of `Zoom`, which
 * it sits beside, and over the same square. Pair with `Pause`.
 */
export function Play({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3.5 2.25v7.5L9.75 6Z" />
    </svg>
  );
}
