/**
 * Render aro.computer's share card to public/opengraph-image.png (1200×630):
 * the current wordmark, rendered in white, centred on black.
 * The card has no text, so satori needs no font. Run `npm run social` after
 * changing src/assets/brand/wordmark.svg and commit the PNG.
 */
import { readFileSync, writeFileSync } from "node:fs";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const width = 1200;
const height = 630;
const artwork = readFileSync(
  "src/assets/brand/wordmark.svg",
  "utf8",
).replaceAll('fill="currentColor"', 'fill="#FFFFFF"');
const wordmark = `data:image/svg+xml;base64,${Buffer.from(artwork).toString("base64")}`;

const svg = await satori(
  {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#000000",
      },
      children: {
        type: "img",
        props: {
          src: wordmark,
          alt: "Aro",
          width: 980,
          height: (980 * 300) / 870,
        },
      },
    },
  },
  { width, height, fonts: [] },
);

const png = new Resvg(svg, { fitTo: { mode: "width", value: width } })
  .render()
  .asPng();
writeFileSync("public/opengraph-image.png", png);
