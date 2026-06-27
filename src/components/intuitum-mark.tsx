export function IntuitumMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height="20"
      viewBox="0 0 20 20"
      width="20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="10" cy="10" fill="currentColor" r="2.25" />
      <path
        d="M10 2.5V7.25M10 12.75V17.5M2.5 10H7.25M12.75 10H17.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.25"
      />
      <circle
        cx="10"
        cy="10"
        r="7.75"
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
}
