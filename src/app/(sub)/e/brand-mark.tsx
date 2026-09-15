// Set to false to restore the original italic mark in both product headers.
const useBlockMark = true;

/** Header-only logo trial; preserve the supplied geometry and inherit the ink color. */
export function BrandMark() {
  if (!useBlockMark) return <>𝑒</>;
  return (
    <svg width="24" height="30" viewBox="0 0 400 500" fill="currentColor" aria-hidden="true" focusable="false">
      <rect x="100" width="300" height="100" />
      <rect y="200" width="300" height="100" />
      <rect x="100" y="400" width="300" height="100" />
    </svg>
  );
}
