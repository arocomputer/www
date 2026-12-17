/**
 * Copy what the site shows of Ask from an Ask checkout: the public guides
 * registered in utils/guides.ts, and CHANGELOG.md for /ask/changelog.
 * Contributor docs and drafts stay there. Run it from the site root:
 * `node scripts/sync.mjs /path/to/ask`. The Sync Ask workflow runs it
 * against Ask's main branch.
 *
 * Edit the guides and changelog in Ask, never here. To add a guide, register
 * its file, slug and title in utils/guides.ts in reading order (that also puts
 * it in the sitemap), then sync. Keep guides' titles and section names stable:
 * links and search results use them. After a hand sync, check /ask/docs in
 * `npm run dev`, search a changed heading with Cmd+K, and run `./x build`.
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
