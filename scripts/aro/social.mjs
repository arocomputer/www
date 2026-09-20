/**
 * Render aro.computer's share card to public/aro/opengraph-image.png (1200×630):
 * the canonical lockup, recoloured to the homepage ink, centred on black.
 * The card has no text, so satori needs no font. Run `npm run social` after
 * changing public/aro/lockup.svg and commit the PNG.
 */
import { readFileSync, writeFileSync } from "node:fs";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const width = 1200;
const height = 630;
const artwork = readFileSync("public/aro/lockup.svg", "utf8").replaceAll(
  'fill="#000000"',
  'fill="#FFFFFF"',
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
          alt: "Aro",
          width: 980,
          height: (980 * 440) / 1495,
        },
      },
    },
  },
  { width, height, fonts: [] },
);

const png = new Resvg(svg, { fitTo: { mode: "width", value: width } })
  .render()
  .asPng();
writeFileSync("public/aro/opengraph-image.png", png);
