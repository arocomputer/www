/** A release shows what's new and what breaks, and folds the rest behind counts. */
import { expect, test } from "@playwright/test";

test("improvements and fixes stay folded until asked for, but breaking changes show", async ({
  page,
}) => {
  await page.goto("/ai/changelog", { waitUntil: "networkidle" });
  const release = page.locator("section", {
    has: page.locator('[id="ts/v0.1.2"]'),
  });
  await expect(release.getByText("Breaking:")).toBeVisible();
  const fix = release.getByText("An empty host name in");
  await expect(fix).toBeHidden();
  await release.locator("summary", { hasText: "Fixed" }).click();
  await expect(fix).toBeVisible();
});

test("the Fixed filter opens every list of fixes", async ({ page }) => {
  await page.goto("/ai/changelog", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Fixed", exact: true }).click();
  await expect(page.locator("details")).not.toHaveCount(0);
  await expect(page.locator("details:not([open])")).toHaveCount(0);
});

test("a link to a folded list opens it", async ({ page }) => {
  await page.goto("/ai/changelog#ts/v0.1.2-fixed");
  await expect(page.getByText("An empty host name in")).toBeVisible();
});
