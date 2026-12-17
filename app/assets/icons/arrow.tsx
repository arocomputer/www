/**
 * The arrow on links that go somewhere. It's drawn rather than typed because
 * the font is loaded without "→", so every system would draw its own. It points
 * right; `back` points it left.
 */
export function Arrow({
  className,
  back,
}: {
  className?: string;
  back?: boolean;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      aria-hidden
      style={back ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5" />
    </svg>
  );
}
