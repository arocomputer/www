/** Match browser preferences to published homepages, with English as the final fallback. */
import { locales, type Locale } from "../content/languages";

/** Honor quality order, regional variants and exclusions; ignore malformed ranges. */
export function preferredLanguage(header: string | null): Locale {
  const preferences = (header ?? "")
    .split(",")
    .flatMap((part) => {
      const match = part
        .trim()
        .match(
          /^([a-z]{1,8}(?:-[a-z0-9]{1,8})*|\*)(?:\s*;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i,
        );
      return match
        ? [
            {
              language: match[1].toLowerCase().split("-")[0],
              quality: Number(match[2] ?? 1),
            },
          ]
        : [];
    })
    .sort((a, b) => b.quality - a.quality);
  for (const { language, quality } of preferences) {
    if (quality === 0) continue;
    if (language === "*") {
      const allowed = locales.find(
        (locale) =>
          !preferences.some(
            (entry) => entry.language === locale && entry.quality === 0,
          ),
      );
      if (allowed) return allowed;
    } else if (locales.includes(language as Locale)) {
      return language as Locale;
    }
  }
  return "en";
}
