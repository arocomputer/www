/**
 * Puts drawings side by side in one image, so they can be judged as a set:
 *
 *   node .agents/skills/isometric/scripts/sheet.mjs OUT.png URL [URL...]
 *
 * One row per page, every drawing on it in light, then dark, then at the size
 * of a thumbnail, where only the silhouette and the colour survive. A URL can
 * be a file, such as file:///home/me/drawing.svg. Give the
 * page being worked on and the pages it has to sit beside. It finds drawings
 * by the kernel's `iso` class, and uses the project's own Playwright.
 *
 * The first page's drawings are also saved one by one, cropped to the object
 * and enlarged, as OUT-1.png, OUT-2.png and so on, in dark, where edges show
 * most: parts that nearly line up, but don't, only show up close.
 *
 * It also prints, for each drawing, how much of its frame it fills, how far
 * its middle is from the frame's, and how many lines it's made of, which says
 * how much detail it has.
 */
import { createRequire } from "node:module";
import { join } from "node:path";

const [out, ...urls] = process.argv.slice(2);
if (!out || !urls.length) {
  console.error("Usage: sheet.mjs OUT.png URL [URL...]");
  process.exit(2);
}
const { chromium } = createRequire(join(process.cwd(), "package.json"))(
  "@playwright/test",
);

const browser = await chromium.launch();

/** Every drawing on a page in one colour scheme, as images, with its measurements. */
async function drawings(url, colorScheme) {
  const page = await browser.newPage({
    colorScheme,
    reducedMotion: "reduce",
    deviceScaleFactor: 2,
    viewport: { width: 1000, height: 900 },
  });
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const found = [];
  for (const svg of await page.locator("svg:has(.iso)").all()) {
    const facts = await svg.evaluate((el) => {
      const { width, height } = el.viewBox.baseVal;
      const box = el.querySelector(".iso").getBBox();
      const percent = (n) => Math.round(n * 100);
      return {
        wide: percent(box.width / width),
        tall: percent(box.height / height),
        right: Math.round(box.x + box.width / 2 - width / 2),
        down: Math.round(box.y + box.height / 2 - height / 2),
        lines: [...el.querySelectorAll(".iso-edge, .iso-etch")]
          .map((path) => path.getAttribute("d").split("M").length - 1)
          .reduce((sum, n) => sum + n, 0),
      };
    });
    const image = (await svg.screenshot()).toString("base64");
    found.push({ image, facts });
  }
  await page.close();
  return found;
}

const rows = await Promise.all(
  urls.map(async (url) => {
    const [light, dark] = await Promise.all([
      drawings(url, "light"),
      drawings(url, "dark"),
    ]);
    return { url, light, dark };
  }),
);

const img = ({ image }, width) =>
  `<img width="${width}" src="data:image/png;base64,${image}">`;
const html = rows
  .map(
    ({ url, light, dark }) =>
      `<p>${url}</p><div>${light.map((d) => img(d, 480)).join("")}</div>` +
      `<div>${dark.map((d) => img(d, 320)).join("")}${light.map((d) => img(d, 110)).join("")}</div>`,
  )
  .join("");
for (const { url, light } of rows)
  light.forEach(({ facts: f }, n) =>
    console.log(
      `${url} #${n + 1}: fills ${f.wide}% by ${f.tall}%, middle off by ${f.right}, ${f.down}px, ${f.lines} lines`,
    ),
  );

const sheet = await browser.newPage({
  viewport: { width: 1480, height: 400 },
});
await sheet.setContent(
  `<style>body{margin:8px;font:12px system-ui;background:#fff}div{display:flex;gap:8px;margin-bottom:8px;align-items:end}p{margin:4px 0}</style>${html}`,
  { waitUntil: "load" },
);
await sheet.screenshot({ path: out, fullPage: true });

const close = await browser.newPage({
  colorScheme: "dark",
  reducedMotion: "reduce",
  deviceScaleFactor: 4,
  viewport: { width: 1000, height: 900 },
});
await close.goto(urls[0], { waitUntil: "load" });
for (const [n, object] of (await close.locator("svg .iso").all()).entries())
  await object.screenshot({ path: out.replace(/(\.png)?$/, `-${n + 1}.png`) });
await browser.close();
