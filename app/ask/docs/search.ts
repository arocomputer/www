/** A search entry represents an article introduction or a single named section. */
export type Entry = {
  page: string;
  heading: string;
  text: string;
  href: string;
};

/** Require all the words, ranking exact titles and headings ahead of body matches. */
export function matches(entries: Entry[], query: string) {
  const phrase = query.toLowerCase().trim();
  if (!phrase) return [];
  const words = phrase.split(/\s+/);
  const scored = [];
  for (const entry of entries) {
    const label = (entry.heading || entry.page).toLowerCase();
    const title = (entry.page + " " + entry.heading).toLowerCase();
    const text = entry.text.toLowerCase();
    if (!words.every((word) => title.includes(word) || text.includes(word)))
      continue;
    // A parent title alone shouldn't turn every section of that guide into a match.
    if (
      entry.heading &&
      !words.some((word) => label.includes(word) || text.includes(word))
    )
      continue;
    let score = text.includes(phrase) ? 3 : 1;
    if (words.every((word) => title.includes(word))) score = 5;
    if (label.includes(phrase)) score = 8;
    if (label === phrase) score = 10;
    if (entry.heading && entry.page.toLowerCase().includes(phrase)) score++;
    scored.push({ entry, score });
  }
  const ranked = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((match) => match.entry);
  // Order the groups by their best result and keep arrow keys in visual order.
  return [...Map.groupBy(ranked, (entry) => entry.page).values()].flat();
}
