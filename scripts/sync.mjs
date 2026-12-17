/**
 * Copy what the site shows of Ask from an Ask checkout: the public guides
 * registered in utils/guides.ts, and CHANGELOG.md for /ask/changelog.
 * Contributor docs and drafts stay there. Run it from the site root:
 * `node scripts/sync.mjs /path/to/ask`. The Sync Ask workflow runs it
 * against Ask's main branch.
 */
import { copyFileSync } from "node:fs";
import { join } from "node:path";
import { guides } from "../utils/guides.ts";

const source = process.argv[2];
if (!source) throw new Error("Pass the path to the Ask repository.");
for (const { file } of guides) {
  const name = `${file}.md`;
  copyFileSync(join(source, "docs", name), join("app/ask/docs/articles", name));
}
copyFileSync(join(source, "CHANGELOG.md"), "app/ask/changelog/changelog.md");
