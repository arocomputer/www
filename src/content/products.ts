/** Software catalog, from agent workflows to development foundations; fragment IDs stay stable. */
import softwareAsk from "@/assets/ask/gallery.webp";
import softwareDiffuse from "@/assets/diffuse/gallery.webp";
import softwareSearch from "@/assets/search/gallery.webp";
import softwareTap from "@/assets/tap/gallery.webp";
import softwareAft from "@/assets/aft/gallery.webp";
import softwareWove from "@/assets/wove/gallery.webp";

export const products = [
  {
    id: "ask",
    name: "Ask",
    category: "Agent delegation",
    href: "/ask",
    artwork: softwareAsk,
    description:
      "Ask hands tasks to coding agents on the models you choose. Work from your terminal or another agent, run tasks in parallel, and return to each conversation with its history and reported usage in view.",
  },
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
    id: "search",
    name: "Search",
    category: "Web retrieval",
    href: "https://github.com/arocomputer/search",
    artwork: softwareSearch,
    description:
      "Search finds live web results, reads pages, and gathers cited passages for people and agents. Run it from your terminal or host it yourself, with explicit limits on how much it reads. Still in early development.",
  },
  {
    id: "tap",
    name: "Tap",
    category: "Tool discovery",
    href: "https://github.com/arocomputer/tap",
    artwork: softwareTap,
    description:
      "Tap shares MCP integrations across your coding agents and devices. Agents start with two tools and discover capabilities as needed, while an optional remote host keeps connectors and upstream credentials in one place.",
  },
  {
    id: "aft",
    name: "Aft",
    category: "Remote development",
    href: "https://github.com/fschrhunt/aft",
    artwork: softwareAft,
    description:
      "Aft connects local tools to projects on your own remote machines through SSH and tmux. Your code stays where it is, with projects, sessions, and forwarded ports close at hand. Available to build from source.",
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
