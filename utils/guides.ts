/** Each contents list comes from the product's docs/README.md via scripts/sync.mjs. */
import ai from "../app/ai/docs/articles/guides.json" with { type: "json" };
import ask from "../app/ask/docs/articles/guides.json" with { type: "json" };
import diffuse from "../app/diffuse/docs/articles/guides.json" with { type: "json" };

export const collections = [
  { product: "ask", name: "Ask", guides: ask },
  { product: "ai", name: "Ai", guides: ai },
  { product: "diffuse", name: "Diffuse", guides: diffuse },
] as const;

export type Collection = (typeof collections)[number];

/** The canonical route for a guide, without any section fragment. */
export function guidePath(product: string, slug: string) {
  return `/${product}/docs/${slug}`;
}
