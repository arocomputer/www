import type { Metadata } from "next";
import localFont from "next/font/local";
import { Specimen } from "./components/specimen";
import count from "./specimen.json";

export const metadata: Metadata = {
  title: "Aro Font",
  description:
    "Aro's wordmark as a typeface. Type anything and watch it become A, r and o, then download the font.",
};

/**
 * The specimen font: every printable character drawn as one of the
 * wordmark's three letters (scripts/font.py builds it). It blocks rather
 * than swaps so the stage never shows the fallback face. Next.js would
 * otherwise preload it on every page of the site.
 */
const specimen = localFont({
  src: "./specimen.woff2",
  weight: "400 700",
  display: "block",
  preload: false,
});

/**
 * /font: Aro Font, the wordmark's three letters as a variable typeface, on
 * one screen with no scrolling and no site footer (its screen is marked
 * data-bare; components/footer.tsx).
 */
export default function Font() {
  return (
    <Specimen
      className={specimen.className}
      family={specimen.style.fontFamily}
      characters={count.characters}
    />
  );
}
