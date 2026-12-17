/**
 * Write the pull request description for a docs sync: which pages it adds,
 * updates or removes, each linked where it lives on aro.computer, and the
 * product commit it brings in, with a compare link back to the last sync.
 * The Sync docs workflow runs it after staging the synced files:
 * `node scripts/describe.mjs ask SOURCE_SHA [PREVIOUS_SHA]`.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseChangelog } from "../app/[product]/changelog/releases.ts";
import { PRODUCTS } from "./sync.mjs";

/**
 * The description, from the staged changes (`git diff --name-status` lines),
 * and the guide lists and changelog before and after.
 */
export function describe({
  product,
  source,
  previous,
  changes,
  before,
  after,
  changelog = { before: "", after: "" },
}) {
  const config = PRODUCTS[product];
  const short = (sha) => sha.slice(0, 7);
  const commit = `[${config.repo}@${short(source)}](https://github.com/${config.repo}/commit/${source})`;
  const lines = [
    `Brings ${config.name}'s docs on aro.computer up to ${commit}.`,
  ];
  if (previous && previous !== source)
    lines.push(
      "",
      `[Everything in ${config.name} since the last sync](https://github.com/${config.repo}/compare/${short(previous)}...${short(source)}).`,
    );

  const rows = [];
  const page = (guide) => `[${guide.title}](${config.site}/${guide.slug})`;
  for (const [status, path] of changes) {
    if (path === config.changelog)
      rows.push([
        "Updated",
        `[Changelog](${config.site.replace(/\/docs$/, "/changelog")}): ` +
          releases(changelog.before, changelog.after),
      ]);
    const file =
      path.startsWith(`${config.docs}/`) && path.match(/([\w-]+)\.md$/)?.[1];
    if (!file) continue;
    const now = after.find((g) => g.file === file);
    const was = before.find((g) => g.file === file);
    if (status === "D" && was) rows.push(["Removed", was.title]);
    else if (status === "A" && now) rows.push(["Added", page(now)]);
    else if (now) rows.push(["Updated", page(now)]);
  }
  const order =
    before.map((g) => g.file).join() !== after.map((g) => g.file).join();
  if (order && !rows.some(([s]) => s !== "Updated"))
    rows.push(["Reordered", `[The contents](${config.site})`]);

  if (rows.length)
    lines.push(
      "",
      "| Change | Page |",
      "| --- | --- |",
      ...rows.map((r) => `| ${r.join(" | ")} |`),
    );
  lines.push(
    "",
    `Every guide link reaches a real section, and every link into ${config.name}'s repository reaches a file that exists at that commit.`,
  );
  return lines.join("\n") + "\n";
}

/** The changelog entries that differ, as "version, title", newest first. */
function releases(before, after) {
  const read = (text) => {
    try {
      return parseChangelog(text);
    } catch {
      return [];
    }
  };
  const old = new Map(read(before).map((r) => [r.version, JSON.stringify(r)]));
  return read(after)
    .filter((r) => old.get(r.version) !== JSON.stringify(r))
    .map(
      (r) => `${r.version === "Next" ? "Unreleased" : r.version}, ${r.title}`,
    )
    .join("; ");
}

if (import.meta.main) {
  const [product, source, previous] = process.argv.slice(2);
  const config = PRODUCTS[product];
  const guides = `${config.docs}/guides.json`;
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
  /** A file as main has it, or "" if main doesn't have it yet. */
  const onMain = (path) => {
    try {
      return git("show", `HEAD:${path}`);
    } catch {
      return "";
    }
  };
  const changes = git("diff", "--cached", "--name-status")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split("\t"));
  process.stdout.write(
    describe({
      product,
      source,
      previous,
      changes,
      before: JSON.parse(onMain(guides) || "[]"),
      after: JSON.parse(readFileSync(guides, "utf8")),
      changelog: {
        before: onMain(config.changelog),
        after: readFileSync(config.changelog, "utf8"),
      },
    }),
  );
}
