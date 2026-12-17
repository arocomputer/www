/**
 * Ask's published guides in reading order, each with its URL slug, its title,
 * and the group it starts in the contents. scripts/sync.mjs writes the list
 * from Ask's docs/README.md, so change the guides in Ask, never here.
 */
import guides from "../app/ask/docs/articles/guides.json";

export { guides };

/** The canonical route for a guide, without any section fragment. */
export function guidePath(slug: string) {
  return `/ask/docs/${slug}`;
}
