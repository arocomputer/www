/** Every public page opens cleanly on a laptop and a phone. */
import { expect, test } from "@playwright/test";
import { PAGES } from "../../utils/site";

const SCREENS = {
  laptop: { width: 1280, height: 800 },
  phone: { width: 390, height: 844 },
};

for (const [screen, viewport] of Object.entries(SCREENS))
  test.describe(screen, () => {
    test.use({ viewport });
    for (const path of Object.keys(PAGES))
      test(`${path} loads without errors or sideways scrolling`, async ({
        page,
      }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        await expect(page.locator("main")).toBeVisible();
        const spill = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(spill).toBe(0);
        expect(errors).toEqual([]);
      });
  });

for (const [path, picture] of [
  ["/", "/opengraph-image.png"],
  ["/ask", "/ask/opengraph-image.png"],
  ["/ask/docs", "/ask/opengraph-image.png"],
  ["/papers/when-a-save-is-really-saved", "/opengraph-image.png"],
])
  test(`a link to ${path} shows its picture`, async ({ page, request }) => {
    await page.goto(path);
    const address = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    const { pathname, search } = new URL(address!);
    expect(pathname).toBe(picture);
    const response = await request.get(pathname + search);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
