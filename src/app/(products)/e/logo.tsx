type LogoProps = { height?: number };

/** Canonical three-bar e logo; inherits the surrounding text color. */
export function Logo({ height = 30 }: LogoProps) {
  return (
    <svg
      width={height * 0.8}
      height={height}
      viewBox="0 0 400 500"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="100" width="300" height="100" />
      <rect y="200" width="300" height="100" />
      <rect x="100" y="400" width="300" height="100" />
    </svg>
  );
}
