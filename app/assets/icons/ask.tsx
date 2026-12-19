/** Ask's mark: a rounded speech bubble. Its body, about 12.5 by 10 units, sets the size every product mark matches. The body is centred, with the tail hanging below. */
export function Ask({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 -0.75 16 16" aria-hidden>
      <path d="M4.5 2.75h7a2.75 2.75 0 0 1 2.75 2.75v3.5A2.75 2.75 0 0 1 11.5 11.75H8l-3.25 2.5v-2.5h-.25A2.75 2.75 0 0 1 1.75 9V5.5A2.75 2.75 0 0 1 4.5 2.75Z" />
    </svg>
  );
}
