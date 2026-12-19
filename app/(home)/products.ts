import { Ai } from "@/app/assets/icons/ai";
import { Ask } from "@/app/assets/icons/ask";
import { Diffuse } from "@/app/assets/icons/diffuse";
import type { RowItem } from "@/components/rows";

/**
 * Homepage software in display order. Released products link to their page.
 * Upcoming products keep their mark's colour and show "Soon".
 */
export const products: RowItem[] = [
  {
    name: "Ask",
    description: "Subagents for your coding agent, on any model you choose",
    href: "/ask",
    icon: Ask,
    color: "var(--orange)",
  },
  {
    name: "Ai",
    description: "The building blocks for AI",
    href: "/ai",
    icon: Ai,
    color: "var(--yellow)",
  },
  {
    name: "Diffuse",
    description: "A code reviewer you run yourself",
    href: "/diffuse",
    icon: Diffuse,
    color: "var(--blue)",
  },
];
