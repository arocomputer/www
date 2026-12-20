/** Release notes shared by the changelog pages, feeds and product sync. */
export type Kind = "new" | "improved" | "fixed";

export type Client = "ts" | "go";

/** The clients a product releases on their own, in the order the filter lists them. */
export const CLIENTS: { client: Client; label: string }[] = [
  { client: "ts", label: "TypeScript" },
  { client: "go", label: "Go" },
];

export type Release = {
  /**
   * The git tag, such as v0.1.0 or go/v0.1.0. An Unreleased section is "Next",
   * or "go/Next" when it is one client's ("## go/Unreleased").
   */
  version: string;
  /** The client a tag like go/v0.1.0 releases; none when the release is the whole product. */
  client?: Client;
  /** ISO date, as CHANGELOG.md gives it; none while in development. */
  date?: string;
  title: string;
  summary?: string;
  changes: { kind: Kind; text: string }[];
};

export const KINDS: { kind: Kind; label: string }[] = [
  { kind: "new", label: "New" },
  { kind: "improved", label: "Improved" },
  { kind: "fixed", label: "Fixed" },
];

const HEADINGS: Record<string, Kind> = {
  New: "new",
  Improved: "improved",
  Fixed: "fixed",
};

/**
 * The releases in a product's CHANGELOG.md: unreleased sections first, then
 * the releases, newest first. A product with two clients keeps each client's
 * sections together in the file, so the order here is by date and the file's
 * only between releases of the same day. An empty Unreleased section is left
 * out. Anything off the shape throws, so a sync that would drop or misfile a
 * change fails its checks instead.
 */
export function parseChangelog(source: string): Release[] {
  const sections = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replaceAll("\r\n", "\n")
    .split(/^## /m)
    .slice(1);
  const seen = new Set<string>();
  const releases = sections.flatMap((section): Release[] => {
    const [heading, ...rest] = section.split("\n");
    const body = rest.join("\n").trim();
    const next = heading.trim().match(/^(?:(ts|go)\/)?Unreleased$/);
    let client = next?.[1] as Client | undefined;
    let version = client ? `${client}/Next` : "Next";
    let date: string | undefined;
    if (!next) {
      const tag = heading.match(
        /^((?:(ts|go)\/)?v\d+\.\d+\.\d+(?:-rc\.\d+)?) · (\d{4}-\d{2}-\d{2})$/,
      );
      if (!tag) throw new Error(`Unexpected changelog heading: ## ${heading}`);
      version = tag[1];
      client = tag[2] as Client | undefined;
      date = tag[3];
      const day = Date.parse(date);
      if (
        !Number.isFinite(day) ||
        new Date(day).toISOString().slice(0, 10) !== date
      )
        throw new Error(`${version}: invalid release date ${date}`);
    } else if (!body) return [];

    if (seen.has(version)) throw new Error(`Duplicate release: ${version}`);
    seen.add(version);
    const [intro, ...lists] = body.split(/^### /m);
    const [title, ...summary] = intro.trim().split("\n");
    const changes = lists.flatMap((list) => {
      const [name, ...lines] = list.split("\n");
      const kind = HEADINGS[name.trim()];
      if (!Object.hasOwn(HEADINGS, name.trim()))
        throw new Error(`${version}: unknown list "### ${name}"`);
      const items: string[] = [];
      for (const line of lines.filter((l) => l.trim())) {
        if (line.startsWith("- ")) items.push(line.slice(2).trim());
        else if (items.length && line.startsWith(" "))
          items[items.length - 1] += " " + line.trim();
        else throw new Error(`${version}: text outside a bullet: ${line}`);
      }
      return items.map((text) => ({ kind, text }));
    });
    const text = [title, ...summary, ...changes.map((c) => c.text)].join(" ");
    for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g))
      if (!href.startsWith("https://"))
        throw new Error(`${version}: link to a full https:// URL: ${href}`);
    if (!title || !changes.length)
      throw new Error(`${version}: needs a title and at least one change`);
    return [
      {
        version,
        client,
        date,
        title: title.trim(),
        summary: summary.join(" ").replace(/\s+/g, " ").trim() || undefined,
        changes,
      },
    ];
  });
  // An undated section sorts above every date; Array.prototype.sort is stable.
  return releases.sort((a, b) => (b.date ?? "9").localeCompare(a.date ?? "9"));
}

/** A release's version number without its client: v0.1.0 for go/v0.1.0. */
export function number(version: string): string {
  return version.slice(version.indexOf("/") + 1);
}

/** Inline markup supported by the product changelogs, without accepting raw HTML. */
export function inline(text: string) {
  return text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part) => {
    const link = part.match(/^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/);
    if (link) return { text: link[1], href: link[2] };
    if (part.startsWith("`") && part.endsWith("`"))
      return { text: part.slice(1, -1), code: true };
    return { text: part };
  });
}

/** A heading links to its own section. Keep its label free of Markdown. */
export function label(text: string) {
  return inline(text)
    .map((part) => part.text)
    .join("");
}
