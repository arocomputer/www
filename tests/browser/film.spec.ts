/** The homepage drawing answers to a video player's keys: F zooms it, Space plays and pauses. */
import { expect, test, type Page } from "@playwright/test";

/** Whether the drawing changes over the next few frames. */
const moving = (page: Page) =>
  page.evaluate(async () => {
    const svg = document.querySelector("figure svg")!;
    const before = svg.innerHTML;
    await new Promise((done) => setTimeout(done, 250));
    return svg.innerHTML !== before;
  });

test("the drawing zooms as soon as it appears, pauses, resumes and zooms back", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const figure = page.locator("figure").first();
  await figure.scrollIntoViewIfNeeded();
  await expect.poll(() => moving(page)).toBe(true);
  await figure.hover();
  await page.keyboard.press("f");
  await expect(figure).toHaveAttribute("data-zoomed", "true");
  await page.keyboard.press("Space");
  await expect.poll(() => moving(page)).toBe(false);
  await page.keyboard.press("Space");
  await expect.poll(() => moving(page)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(figure).not.toHaveAttribute("data-zoomed");
});

test("the drawing holds still when motion is reduced", async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("figure svg").first()).toBeVisible();
  expect(await moving(page)).toBe(false);
  await page.close();
});
