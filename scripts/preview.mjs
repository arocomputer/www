/**
 * Draws the pictures shared links show, 1200 by 630, one for each page in
 * PICTURES: its name and a line about it beside its first drawing, all taken
 * from the page itself. They're committed. Next.js finds each by its name; docs
 * and changelogs (app/[product]/layout.tsx) and papers name theirs. Run it again when a page's
 * drawing, name or line changes, with the site running:
 *
 *   node scripts/preview.mjs http://localhost:3000
 */
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

/** Each page's folder in app/, its line, and the drawing to show. */
const PICTURES = {
  "/": {
    folder: "app",
    line: "We build software for all your creations.",
  },
  "/ask": { folder: "app/ask", line: "Subagents for your coding agent" },
  "/ai": { folder: "app/ai", line: "The building blocks for AI", drawing: 1 },
  "/diffuse": {
    folder: "app/diffuse",
    line: "A code reviewer you run yourself",
  },
};

const site = process.argv[2];
if (!site) {
  console.error("Usage: node scripts/preview.mjs URL");
  process.exit(2);
}

const browser = await chromium.launch();
for (const [path, { folder, line, drawing = 0 }] of Object.entries(PICTURES)) {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  await page.goto(new URL(path, site).href, { waitUntil: "networkidle" });
  await page.evaluate(
    ({ line, drawing }) => {
      const name = document.querySelector("main h1 > span, [data-logo]");
      const art = document.querySelectorAll("figure svg")[drawing];
      const home = name.matches("[data-logo]");
      const card = document.createElement("div");
      card.style.cssText =
        "position:fixed;inset:0;z-index:99;overflow:hidden;background:var(--bg)";
      const words = document.createElement("div");
      words.style.cssText =
        "position:absolute;left:72px;top:0;bottom:0;width:400px;display:flex;flex-direction:column;justify-content:center;gap:20px;font-size:30px;line-height:1.35;text-wrap:balance;letter-spacing:-0.02em;color:var(--muted)";
      const mark = name.cloneNode(true);
      mark.style.cssText += home
        ? ";zoom:2.2;margin:0;animation:none;opacity:1;align-self:start"
        : ";font-size:76px;line-height:1.2;letter-spacing:-0.03em;color:var(--ink)";
      const picture = art.cloneNode(true);
      picture.style.cssText = `position:absolute;height:auto;width:${home ? 1100 : 740}px;left:${home ? 400 : 440}px;top:50%;translate:0 -50%`;
      // The bench runs off its picture, so it fades out instead of being cut.
      if (home)
        picture.style.maskImage =
          "linear-gradient(to right, transparent 4%, #000 26%)";
      words.append(mark, line);
      card.append(picture, words);
      document.body.append(card);
    },
    { line, drawing },
  );
  await page.screenshot({ path: `${folder}/opengraph-image.png` });
  const name = path === "/" ? "Aro" : await page.locator("main h1").innerText();
  await writeFile(`${folder}/opengraph-image.alt.txt`, `${name}. ${line}\n`);
  await page.close();
}
await browser.close();
