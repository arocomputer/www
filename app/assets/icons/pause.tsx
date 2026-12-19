/** Pause: two bars in the same rounded line as `Zoom`, which it sits beside. Pair with `Play`. */
export function Pause({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M4 2.25v7.5M8 2.25v7.5" />
    </svg>
  );
}
