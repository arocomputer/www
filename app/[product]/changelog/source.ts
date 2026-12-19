import { notFound } from "next/navigation";
import ai from "@/app/ai/changelog/changelog.md";
import ask from "@/app/ask/changelog/changelog.md";
import diffuse from "@/app/diffuse/changelog/changelog.md";
import { SITE_URL, GITHUB_URL } from "@/utils/site";
import { parseChangelog } from "./releases";

const sources = {
  ask: { name: "Ask", source: ask },
  ai: { name: "Ai", source: ai },
  diffuse: { name: "Diffuse", source: diffuse },
};

export function generateStaticParams() {
  return Object.keys(sources).map((product) => ({ product }));
}

/** Both routes read the same snapshot written by scripts/sync.mjs. */
export function changelog(product: string) {
  if (product !== "ask" && product !== "ai" && product !== "diffuse")
    notFound();
  const { name, source } = sources[product];
  const url = `${SITE_URL}/${product}/changelog`;
  return {
    name,
    url,
    feed: url + ".xml",
    github: `${GITHUB_URL}/${product}/releases`,
    releases: parseChangelog(source),
  };
}
