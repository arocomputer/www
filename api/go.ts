/**
 * Go import paths under aro.computer, so a Go client installs by product name
 * (`go get aro.computer/ai`) wherever its code lives. The go command asks the
 * path, and every package path below it, with `?go-get=1` and reads the
 * `go-import` tag in the answer. Without that query the website answers as
 * usual, so the same address is the product's page in a browser.
 *
 * A module in a subdirectory of its repository needs Go 1.25 or later, and its
 * versions are tagged with the subdirectory: `go/v0.2.0`. Add a module to
 * MODULES.
 */

/** Each module's path on this site: its repository and the folder holding its go.mod. */
export const MODULES: Record<string, { repo: string; subdir?: string }> = {
  "/ai": { repo: "arocomputer/ai", subdir: "go" },
};

/** The go command's answer for a path in a module, or nothing for any other request. */
export function goImport(url: URL): Response | undefined {
  if (url.searchParams.get("go-get") !== "1") return;
  const root = Object.keys(MODULES).find(
    (path) => url.pathname === path || url.pathname.startsWith(`${path}/`),
  );
  if (!root) return;
  const { repo, subdir } = MODULES[root];
  const content = `aro.computer${root} git https://github.com/${repo}${subdir ? ` ${subdir}` : ""}`;
  return new Response(
    `<!doctype html><meta name="go-import" content="${content}">\n`,
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    },
  );
}
