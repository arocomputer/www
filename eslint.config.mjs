import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Pagefind emits its browser bundle during postbuild.
    "public/e/pagefind/**",
    // Parked-for-later pages — kept in the repo, not built or linted.
    "src/drafts/**",
  ]),
]);

export default eslintConfig;
