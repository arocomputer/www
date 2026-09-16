import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import * as pagefind from "pagefind";

/** Index only built e articles, using their real routes and heading anchors. */
async function indexDocs() {
  const base = ".next/server/app/e";
  const nested = await readdir(join(base, "docs"), { recursive: true });
  const files = [
    "docs.html",
    ...nested
      // Safety is a legacy redirect into Legal, not a searchable docs article.
      .filter((name) => name.endsWith(".html") && name !== "safety.html")
      .map((name) => join("docs", name)),
  ];
  const { index, errors } = await pagefind.createIndex({
    rootSelector: "[data-pagefind-body]",
    forceLanguage: "en",
  });
  if (!index || errors.length)
    throw new Error(errors.join("\n") || "Could not create docs index");
  for (const file of files) {
    const content = await readFile(join(base, file), "utf8");
    if (!content.includes("data-pagefind-body"))
      throw new Error(`Missing search body: ${file}`);
    const result = await index.addHTMLFile({
      url: `/e/${file.replace(/\.html$/, "").replaceAll("\\", "/")}`,
      content,
    });
    if (result.errors.length) throw new Error(result.errors.join("\n"));
  }
  const result = await index.writeFiles({ outputPath: "public/e/pagefind" });
  if (result.errors.length) throw new Error(result.errors.join("\n"));
  console.log(`Indexed ${files.length} e documentation pages.`);
}

try {
  await indexDocs();
} finally {
  await pagefind.close();
}
