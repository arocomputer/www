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
