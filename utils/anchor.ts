/**
 * The fragment a guide's `## ` heading gets on the site, the way GitHub makes
 * it: lowercase, punctuation dropped, spaces to hyphens. The docs page uses it
 * for section ids, and scripts/sync.mjs checks every `#section` link with it,
 * so a link that works on GitHub works on the site.
 */
export function anchor(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^\w -]/g, "")
    .replaceAll(" ", "-");
}
