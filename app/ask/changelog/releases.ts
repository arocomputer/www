/**
 * Ask's releases for /ask/changelog, read from changelog.md: a copy of
 * CHANGELOG.md in the Ask repository, which scripts/sync.mjs keeps current.
 * That file is the record; its shape is described at its top.
 *
 * Text may hold `code` and [links](https://…). Each change has a kind, which
 * picks its square's colour on the page: new is orange, improved is blue, fixed
 * is yellow. The release itself is the ink square.
 */
export type Kind = "new" | "improved" | "fixed";

export type Release = {
  /** The tag, or "Next" for the Unreleased section. */
  version: string;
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
 * The releases in Ask's CHANGELOG.md, newest first, as the file lists them. An
 * empty Unreleased section is left out. Anything off the shape throws, so a
 * sync that would drop or misfile a change fails its checks instead.
 */
export function parseChangelog(source: string): Release[] {
  const sections = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replaceAll("\r\n", "\n")
    .split(/^## /m)
    .slice(1);
  return sections.flatMap((section) => {
    const [heading, ...rest] = section.split("\n");
    const body = rest.join("\n").trim();
    let version = "Next";
    let date: string | undefined;
    if (heading.trim() !== "Unreleased") {
      const tag = heading.match(
        /^(v\d+\.\d+\.\d+(?:-rc\.\d+)?) · (\d{4}-\d{2}-\d{2})$/,
      );
      if (!tag) throw new Error(`Unexpected changelog heading: ## ${heading}`);
      [, version, date] = tag;
    } else if (!body) return [];

    const [intro, ...lists] = body.split(/^### /m);
    const [title, ...summary] = intro.trim().split("\n");
    const changes = lists.flatMap((list) => {
      const [name, ...lines] = list.split("\n");
      const kind = HEADINGS[name.trim()];
      if (!kind) throw new Error(`${version}: unknown list "### ${name}"`);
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
        date,
        title: title.trim(),
        summary: summary.join(" ").replace(/\s+/g, " ").trim() || undefined,
        changes,
      },
    ];
  });
}
