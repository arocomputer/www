/** Compile repository-authored MDX without evaluating imports or expressions. */
export const SAFE_MDX_OPTIONS = {
  blockJS: true,
  blockDangerousJS: true,
} as const;
