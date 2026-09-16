/**
 * Render intuitum.sh's share card to public/opengraph-image.png (1200×630):
 * the canonical lockup, recoloured to the homepage ink, centred on black.
 * The card has no text, so satori needs no font. Run `npm run social` after
 * changing public/lockup.svg and commit the PNG.
 */
import { readFileSync, writeFileSync } from "node:fs";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const width = 1200;
const height = 630;
const artwork = readFileSync("public/lockup.svg", "utf8").replaceAll(
  'fill="#000000"',
  'fill="#DEE6D1"',
);
const lockup = `data:image/svg+xml;base64,${Buffer.from(artwork).toString("base64")}`;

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
          src: lockup,
          alt: "Intuitum",
          width: 1080,
          height: (1080 * 709) / 4523,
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
