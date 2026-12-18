/**
 * Zoom: two corners, top right and bottom left, opening out to zoom in and
 * folding in to zoom back out, as a video player's full-screen button does.
 * It covers the same square as `Pause` and `Play`, which it sits beside.
 * Change between the two with components/swap.module.css.
 */
export function Zoom({
  out,
  className,
}: {
  out?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path
        d={
          out
            ? "M7.25 2.25L7.25 4.75L9.75 4.75M2.25 7.25L4.75 7.25L4.75 9.75"
            : "M6.25 2.25L9.75 2.25L9.75 5.75M2.25 6.25L2.25 9.75L5.75 9.75"
        }
      />
    </svg>
  );
}
