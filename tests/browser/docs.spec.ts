/** Finding your way around the docs: search from the keyboard, contents on a phone. */
import { expect, test } from "@playwright/test";

test("search opens, finds a guide and goes to it from the keyboard", async ({
  page,
}) => {
  await page.goto("/ask/docs/what-is-ask", { waitUntil: "networkidle" });
  await page.keyboard.press("Control+k");
  const field = page.getByRole("combobox", { name: "Search documentation" });
  await expect(field).toBeFocused();
  await field.fill("homebrew");
  await expect(page.getByRole("option").first()).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ask\/docs\/install/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("search text leaves out the lines that rule tables", async ({
  request,
}) => {
  const index = await request.get("/ask/docs/search");
  expect(await index.text()).not.toContain("--- ---");
});

test("Escape closes search", async ({ page }) => {
  await page.goto("/ask/docs/what-is-ask", { waitUntil: "networkidle" });
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("picking Go changes every sample, in place, and lasts to the next guide", async ({
  page,
}) => {
  await page.goto("/ai/docs/first-turn", { waitUntil: "networkidle" });
  const go = page.getByRole("button", { name: "Go", exact: true });
  const code = page.locator("pre:visible");
  await expect(code.filter({ hasText: "package main" })).toHaveCount(0);
  await go.last().scrollIntoViewIfNeeded();
  const before = await go.last().boundingBox();
  await go.last().click();
  await expect(code.filter({ hasText: "package main" })).toHaveCount(2);
  await expect(code.filter({ hasText: "import {" })).toHaveCount(0);
  const after = await go.last().boundingBox();
  expect(Math.abs(after!.y - before!.y)).toBeLessThan(2);
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(/\/ai\/docs\/providers$/);
  await expect(go.first()).toHaveAttribute("aria-pressed", "true");
});

test("without JavaScript, both languages show", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/ai/docs/first-turn");
  const code = page.locator("pre:visible");
  await expect(code.filter({ hasText: "package main" })).toHaveCount(2);
  await expect(code.filter({ hasText: "import {" })).toHaveCount(2);
  await page.close();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("the contents open in a sheet and lead to another guide", async ({
    page,
  }) => {
    await page.goto("/ask/docs/what-is-ask", { waitUntil: "networkidle" });
    const toggle = page.getByRole("button", { name: "Contents", exact: true });
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page
      .getByRole("navigation", { name: "Ask documentation" })
      .getByRole("link", { name: "Install Ask", exact: true })
      .tap();
    await expect(page).toHaveURL(/\/ask\/docs\/install$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
