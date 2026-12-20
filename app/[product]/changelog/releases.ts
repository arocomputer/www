/** Release notes shared by the changelog pages, feeds and product sync. */
export type Kind = "new" | "improved" | "fixed";

export type Client = "ts" | "go";

/** The clients a product releases on their own, in the order the filter lists them. */
export const CLIENTS: { client: Client; label: string }[] = [
  { client: "ts", label: "TypeScript" },
  { client: "go", label: "Go" },
];

export type Release = {
  /** The git tag, such as v0.1.0 or go/v0.1.0. */
  version: string;
  /** The client a tag like go/v0.1.0 releases; none when the release is the whole product. */
  client?: Client;
  /** ISO date, as CHANGELOG.md gives it. */
  date: string;
  title: string;
  summary?: string;
  /** The few changes worth reading first, each with a short title. They count as new. */
  highlights: { title: string; text: string }[];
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
 * The releases in a product's changelog as scripts/sync.mjs publishes it,
 * without its Unreleased sections, newest first. Releases of the same day run
 * from the highest version down, whichever client they're for, and keep the
 * file's order when two clients share a version. Anything off the shape
 * throws, including Markdown that `inline` can't show, so a sync that would
 * drop, misfile or garble a change fails its checks instead.
 */
export function parseChangelog(source: string): Release[] {
  const sections = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replaceAll("\r\n", "\n")
    .split(/^## /m)
    .slice(1);
  const seen = new Set<string>();
  const releases = sections.map((section): Release => {
    const [heading, ...rest] = section.split("\n");
    const body = rest.join("\n").trim();
    const tag = heading.match(
      /^((?:(ts|go)\/)?v\d+\.\d+\.\d+(?:-rc\.\d+)?) · (\d{4}-\d{2}-\d{2})$/,
    );
    if (!tag) throw new Error(`Unexpected changelog heading: ## ${heading}`);
    const [, version, , date] = tag;
    const client = tag[2] as Client | undefined;
    const day = Date.parse(date);
    if (
      !Number.isFinite(day) ||
      new Date(day).toISOString().slice(0, 10) !== date
    )
      throw new Error(`${version}: invalid release date ${date}`);

    if (seen.has(version)) throw new Error(`Duplicate release: ${version}`);
    seen.add(version);
    const [intro, ...lists] = body.split(/^### /m);
    const [title, ...summary] = intro.trim().split("\n");
    const highlights: Release["highlights"] = [];
    const changes = lists.flatMap((list) => {
      const [name, ...lines] = list.split("\n");
      const kind = HEADINGS[name.trim()];
      const highlighted = name.trim() === "Highlights";
      if (!highlighted && !Object.hasOwn(HEADINGS, name.trim()))
        throw new Error(`${version}: unknown list "### ${name}"`);
      const items: string[] = [];
      for (const line of lines.filter((l) => l.trim())) {
        if (line.startsWith("- ")) items.push(line.slice(2).trim());
        else if (items.length && line.startsWith(" "))
          items[items.length - 1] += " " + line.trim();
        else throw new Error(`${version}: text outside a bullet: ${line}`);
      }
      if (!highlighted) return items.map((text) => ({ kind, text }));
      for (const item of items) {
        const [, title, text] = item.match(/^\*\*(.+?)\.\*\* (.+)$/) ?? [];
        if (!title)
          throw new Error(
            `${version}: start a highlight with "**Title.**": ${item}`,
          );
        highlights.push({ title, text });
      }
      return [];
    });
    const texts = [
      title,
      summary.join(" "),
      ...highlights.flatMap((h) => [h.title, h.text]),
      ...changes.map((c) => c.text),
    ];
    for (const text of texts) {
      const stray = leftover(inline(text));
      if (stray)
        throw new Error(`${version}: Markdown the site can't show: ${stray}`);
    }
    const text = texts.join(" ");
    for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g))
      if (!href.startsWith("https://"))
        throw new Error(`${version}: link to a full https:// URL: ${href}`);
    if (!title || !(changes.length || highlights.length))
      throw new Error(`${version}: needs a title and at least one change`);
    return {
      version,
      client,
      date,
      title: title.trim(),
      summary: summary.join(" ").replace(/\s+/g, " ").trim() || undefined,
      highlights,
      changes,
    };
  });
  return releases.sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      rank(b.version).localeCompare(rank(a.version), "en", { numeric: true }),
  );
}

/** A version as text that sorts in release order: v0.2.0 comes after v0.2.0-rc.1. */
function rank(version: string) {
  const own = number(version);
  return own.includes("-") ? own : `${own}-z`;
}

/** A release's version number without its client: v0.1.0 for go/v0.1.0. */
export function number(version: string): string {
  return version.slice(version.indexOf("/") + 1);
}

/**
 * A run of a line: plain text, code, or a link or bold text, whose `parts` are
 * what's inside it. `text` is always the words alone, without markup.
 */
export type Part = {
  text: string;
  code?: boolean;
  href?: string;
  parts?: Part[];
};

/** Inline markup supported by the product changelogs, without accepting raw HTML. */
export function inline(text: string): Part[] {
  return text
    .split(/(`[^`]+`|\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))/)
    .filter(Boolean)
    .map((part) => {
      const code = part.match(/^`([^`]+)`$/);
      if (code) return { text: code[1], code: true };
      const link = part.match(/^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/);
      const inside = link?.[1] ?? part.match(/^\*\*(.+)\*\*$/)?.[1];
      if (!inside) return { text: part };
      return { text: label(inside), href: link?.[2], parts: inline(inside) };
    });
}

/** The first plain text still holding Markdown, which a reader would see as typed. */
function leftover(parts: Part[]): string | undefined {
  for (const { text, code, parts: inside } of parts) {
    const stray = inside
      ? leftover(inside)
      : !code && /[*`]|\]\(/.test(text) && text;
    if (stray) return stray;
  }
}

/** Whether a release has changes of a kind. Its highlights are new ones. */
export function has({ changes, highlights }: Release, kind: Kind) {
  return (
    changes.some((c) => c.kind === kind) ||
    (kind === "new" && highlights.length > 0)
  );
}

/** Whether a change opens with a bold "Breaking:", so a reader must see it before upgrading. */
export function breaking(text: string) {
  return text.startsWith("**Breaking:**");
}

/** A heading links to its own section. Keep its label free of Markdown. */
export function label(text: string) {
  return inline(text)
    .map((part) => part.text)
    .join("");
}
