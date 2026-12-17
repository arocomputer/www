import { Ask } from "@/components/icons/ask";
import { Diffuse } from "@/components/icons/diffuse";
import type { RowItem } from "@/components/rows";

/**
 * What Aro makes, in the order the homepage lists it. Released products link to
 * their page on the site, which links on to the source. One that isn't out yet has no link and shows "Soon": its row
 * goes grey, but its mark keeps its colour.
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
    name: "Diffuse",
    description: "A code reviewer you run yourself",
    status: "Soon",
    icon: Diffuse,
    color: "var(--blue)",
  },
];
