type LogoProps = {
  className?: string;
  title?: string | null;
};

/** The standalone Intuitum square, rendered in the current text color. */
export function Logo({ className, title = "Intuitum" }: LogoProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 700 700"
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="700" height="700" />
    </svg>
  );
}
