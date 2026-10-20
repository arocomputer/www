/** Public destinations, copy, and artwork for the homepage and orange software collection. */
import e from "@/sites/aro/assets/artwork/e.webp";
import diffuse from "@/sites/aro/assets/artwork/diffuse.webp";
import wove from "@/sites/aro/assets/artwork/wove.webp";
import softwareE from "@/sites/aro/assets/artwork/software-e-hires.webp";
import softwareDiffuse from "@/sites/aro/assets/artwork/software-diffuse-hires.webp";
import softwareWove from "@/sites/aro/assets/artwork/software-wove-hires.webp";

export const products = [
  {
    name: "e",
    category: "Coding agent",
    href: "/e",
    artwork: e,
    catalogArtwork: softwareE,
    catalogSummary:
      "e is a coding agent you can adapt to the way you work. Extend it with your own tools, commands, themes, and skills, and make it part of the development environment you already use.",
    summary:
      "The coding agent you can put anywhere. Extend it with your own tools, commands, themes, and skills.",
  },
  {
    name: "Diffuse",
    category: "Code review",
    href: "/diffuse",
    artwork: diffuse,
    catalogArtwork: softwareDiffuse,
    catalogSummary:
      "Diffuse reviews pull requests with the surrounding codebase in view. It looks beyond the changed lines to how the code fits together, so the review reflects the system you're actually working on.",
    summary:
      "Reviews pull requests against the systems they change, with the model of the codebase the change touches.",
  },
  {
    name: "Wove",
    category: "Terminal interfaces",
    href: "https://wovetui.com",
    artwork: wove,
    catalogArtwork: softwareWove,
    catalogSummary:
      "Wove is a Rust library for building terminal interfaces with flexbox and grid layouts. It includes rendering you can test without opening a terminal, and is still in early development.",
    summary:
      "A Rust library for building terminal user interfaces, with flexbox and grid layouts and rendering you can test without opening a terminal. Early in development, and its API is still changing.",
  },
];
