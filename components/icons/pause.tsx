/** Pause: two solid rounded bars. Pair with `Play`. */
export function Pause({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 12 12" aria-hidden>
      <rect x="2" y="1.5" width="2.75" height="9" rx="0.75" />
      <rect x="7.25" y="1.5" width="2.75" height="9" rx="0.75" />
    </svg>
  );
}
