/** A closed book with two title lines for documentation links. */
export function Book({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden>
      <path d="M2.5 12.5V4a2.25 2.25 0 0 1 2.25-2.25h7.5A1.25 1.25 0 0 1 13.5 3v10a1.25 1.25 0 0 1-1.25 1.25h-8a1.75 1.75 0 0 1 0-3.5h9.25" />
      <path d="M5.5 4.75h5M5.5 7.25h3.25" />
    </svg>
  );
}
