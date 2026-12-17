/** A chevron for stepping between things. It points right; `back` points it left. */
export function Chevron({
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
      <path d="M6.25 3.5 10.75 8l-4.5 4.5" />
    </svg>
  );
}
