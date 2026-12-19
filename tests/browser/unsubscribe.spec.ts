/** Email scanners open links, so opening an unsubscribe link must only ask. */
import { expect, test } from "@playwright/test";
import { signUnsubToken } from "../../api/email/unsubscribe";

test("opening an unsubscribe link asks first and sends nothing", async ({
  page,
}) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") sent.push(request.url());
  });
  const token = signUnsubToken("someone@example.com");
  await page.goto(`/unsubscribe?token=${encodeURIComponent(token)}`);
  await expect(
    page.getByRole("button", { name: "Confirm unsubscribe" }),
  ).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(sent).toEqual([]);
});

test("a link that isn't ours offers no button", async ({ page }) => {
  await page.goto("/unsubscribe?token=forged");
  await expect(page.getByText("This link isn’t valid")).toBeVisible();
  await expect(page.getByRole("button", { name: /unsubscribe/i })).toHaveCount(
    0,
  );
});
