/** A row lights up the moment the pointer reaches it, so crossing a list quickly doesn't flicker (app/globals.css). */
import { expect, test } from "@playwright/test";

test("a row is fully lit as soon as it's hovered", async ({ page }) => {
  await page.goto("/papers");
  const row = page.locator("main a[href^='/papers/']").first();
  await row.evaluate((element) =>
    element.addEventListener("pointerenter", () =>
      requestAnimationFrame(() => {
        element.dataset.lit = getComputedStyle(element, "::before").opacity;
      }),
    ),
  );
  await row.hover();
  await expect(row).toHaveAttribute("data-lit", "1");
});
