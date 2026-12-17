/**
 * The mark for a product we haven't named yet: a dashed circle, a shape still
 * being drawn. Nothing shows it right now; it's kept for the next one.
 */
export function Upcoming({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden>
      <circle cx="8" cy="8" r="5" strokeDasharray="2.2 2" />
    </svg>
  );
}
