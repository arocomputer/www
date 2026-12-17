/** Ai's three building blocks form a small A at the homepage's 16px size. */
export function Ai({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden>
      <rect x="5.5" y="2" width="5" height="4.75" rx="1" />
      <rect x="1.75" y="9.25" width="5" height="4.75" rx="1" />
      <rect x="9.25" y="9.25" width="5" height="4.75" rx="1" />
    </svg>
  );
}
