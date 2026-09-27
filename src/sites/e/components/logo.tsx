type LogoProps = { height?: number };

/** The e mark: two curved halves meeting under an open bowl, in the surrounding ink color. */
export function Logo({ height = 22 }: LogoProps) {
  return (
    <svg
      width={(height * 110) / 50}
      height={height}
      viewBox="0 0 110 50"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M50 40C27.9086 40 10 22.0914 10 0H0V50H50V40Z" />
      <path d="M60 40C82.0914 40 100 22.0914 100 0H110V50H60V40Z" />
    </svg>
  );
}
