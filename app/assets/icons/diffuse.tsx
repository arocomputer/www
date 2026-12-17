/** Diffuse's mark: two overlapping ovals, filling the same box as Ask's bubble. */
export function Diffuse({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden>
      <ellipse cx="5.75" cy="8" rx="4" ry="5" />
      <ellipse cx="10.25" cy="8" rx="4" ry="5" />
    </svg>
  );
}
