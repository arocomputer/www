/**
 * The browser tests: tests/browser/ in Chromium, against the built Worker
 * (`./x build` first), as production serves it. Run them with `./x browser`.
 */
import { defineConfig } from "@playwright/test";

// Signs the test's own unsubscribe link. The tests never submit its form.
process.env.UNSUBSCRIBE_SECRET = "browser-tests";

export default defineConfig({
  testDir: "tests/browser",
  outputDir: "dist/browser",
  fullyParallel: true,
  // A CI runner does nothing else, so the tests take every core; locally, half.
  workers: process.env.CI ? "100%" : undefined,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:8790", trace: "retain-on-failure" },
  webServer: {
    command:
      "wrangler dev --port 8790 --var UNSUBSCRIBE_SECRET:browser-tests --show-interactive-dev-session=false",
    url: "http://localhost:8790/robots.txt",
  },
});
