type LogoProps = {
  className?: string;
  title?: string | null;
};

/**
 * The Intuitum mark — three interlocking arcs. The paths use `currentColor` so
 * the mark inherits the surrounding ink/paper color. Kept as three separate
 * paths (not merged into one `d`) because the arcs overlap: flattening them
 * would let the winding rules cancel the shared regions into holes.
 *
 * `onDragStart` preventDefault — browsers mint a drag image from SVGs by
 * default. ParticleLogo used to leave an opacity-0 fallback in the tree that
 * could still be dragged as a solid mark; block that anywhere the mark is used.
 */
export function Logo({ className, title = "Intuitum" }: LogoProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 797 791"
      fill="none"
      onDragStart={(e) => e.preventDefault()}
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 520.534C0 669.909 121.04 791 270.351 791C310.6 791 348.795 782.2 383.118 766.42C290.113 723.661 225.534 629.642 225.534 520.534C227.107 409.149 291.242 316.888 383.118 274.648C348.795 258.867 310.6 250.068 270.351 250.068C212.189 250.068 158.317 268.442 114.212 297.797C45.1082 348.697 0 429.346 0 520.534Z"
        fill="currentColor"
      />
      <path
        d="M526.649 790.323C675.96 790.323 797 669.231 797 519.857C797 429.937 753.138 350.266 685.679 297.12C684.362 390.646 639.566 469.669 571.46 517.95C527.361 549.212 473.489 567.586 415.328 567.586C355.899 567.586 300.949 548.402 256.298 519.857C256.298 628.965 320.878 722.983 413.882 765.743C448.205 781.523 486.4 790.323 526.649 790.323Z"
        fill="currentColor"
      />
      <path
        d="M399.946 0C250.635 0 129.595 121.091 129.595 270.466C173.7 241.111 227.572 222.736 285.734 222.736C325.983 222.736 364.177 231.536 398.5 247.316C490.962 289.827 555.33 383 556.077 491.296C624.184 443.014 668.98 363.992 670.296 270.466C670.296 121.091 549.256 0 399.946 0Z"
        fill="currentColor"
      />
    </svg>
  );
}
