/** Play: a solid, softly rounded triangle. Pair with `Pause`. */
export function Play({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 12 12" aria-hidden>
      <path d="M3 1.9v8.2a.6.6 0 0 0 .9.5l6.6-4.1a.6.6 0 0 0 0-1L3.9 1.4a.6.6 0 0 0-.9.5Z" />
    </svg>
  );
}
