import { expect, test } from "@playwright/test";

// Playing again must carry on, not replay the fades that had finished: the
// text flickered when pause was pressed quickly.
test("pausing and playing doesn't fade the text in again", async ({ page }) => {
  await page.goto("/diffuse");
  const stage = page.locator("[class*=stage]").first();
  await stage.scrollIntoViewIfNeeded();
  const line = stage.locator("[data-line]").nth(1);
  await expect(line).toHaveCSS("opacity", "1");
  const button = stage.getByRole("button", { name: /the example/ });
  for (let press = 0; press < 6; press++) {
    await button.click();
    const opacity = await line.evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe("1");
  }
});
