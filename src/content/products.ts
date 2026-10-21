/** Ordered product catalog for the Software gallery; IDs remain stable for bookmarked fragments. */
import softwareE from "@/assets/e/gallery.webp";
import softwareDiffuse from "@/assets/diffuse/gallery.webp";
import softwareWove from "@/assets/wove/gallery.webp";

export const products = [
  {
    id: "diffuse",
    name: "Diffuse",
    category: "Code review",
    href: "/diffuse",
    artwork: softwareDiffuse,
    description:
      "Diffuse reviews pull requests with the surrounding codebase in view. It looks beyond the changed lines to how the code fits together, so the review reflects the system you're actually working on.",
  },
  {
    id: "e",
    name: "e",
    category: "Coding agent",
    href: "/e",
    artwork: softwareE,
    description:
      "e is a coding agent you can adapt to the way you work. Extend it with your own tools, commands, themes, and skills, and make it part of the development environment you already use.",
  },
  {
    id: "wove",
    name: "Wove",
    category: "Terminal interfaces",
    href: "https://wovetui.com",
    artwork: softwareWove,
    description:
      "Wove is a Rust library for building terminal interfaces with flexbox and grid layouts. It includes rendering you can test without opening a terminal, and is still in early development.",
  },
];
