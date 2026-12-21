/**
 * get.aro.computer: one download address for every Aro product, so install
 * commands stay short and keep working wherever the files move.
 *
 *   /                          the site
 *   /NAME                      the product's page
 *   /NAME/install.sh           its installer (also install.ps1, uninstall.sh)
 *   /NAME/latest               its latest release; installers read the tag from
 *                              where this lands, as with GitHub's releases/latest
 *   /NAME/download/TAG/FILE    FILE from release TAG
 *   /NAME/FILE                 FILE from the latest release
 *
 * Every answer is a redirect to the product's GitHub repository (installers
 * from its default branch, files from its releases), so nothing is stored
 * here. That only works for a public repository: a private one's release files
 * can't be fetched anonymously. Add a product to PRODUCTS.
 */

/** Every product with an installer: its repository and the page that describes it. */
export const PRODUCTS: Record<string, { repo: string; page: string }> = {
  ask: { repo: "arocomputer/ask", page: "https://aro.computer/ask" },
  diffuse: {
    repo: "arocomputer/diffuse",
    page: "https://aro.computer/diffuse",
  },
  // Pair has no page on the site yet, so its name leads to its repository.
  pair: {
    repo: "arocomputer/pair",
    page: "https://github.com/arocomputer/pair",
  },
};

/** Files that come from the repository's default branch rather than a release. */
const INSTALLERS = new Set(["install.sh", "install.ps1", "uninstall.sh"]);

/** A file or tag name: no slashes, and not a dot-only name. */
function plain(part: string): boolean {
  return /^[A-Za-z0-9._+-]+$/.test(part) && part !== "." && part !== "..";
}

function redirect(location: string): Response {
  return new Response(null, {
    status: 302,
    headers: { Location: location, "Cache-Control": "public, max-age=300" },
  });
}

function text(status: number, body: string): Response {
  return new Response(`${body}\n`, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

/** Answer one request to get.aro.computer. */
export function getResponse(request: Request): Response {
  if (request.method !== "GET" && request.method !== "HEAD")
    return text(405, "method not allowed");
  const parts = new URL(request.url).pathname.split("/").filter(Boolean);
  const [name, ...rest] = parts;
  if (!name) return redirect("https://aro.computer/");
  const product = PRODUCTS[name];
  if (!product || !rest.every(plain)) return text(404, "not found");
  const repo = `https://github.com/${product.repo}`;
  const [first, tag, file] = rest;
  if (rest.length === 0) return redirect(product.page);
  if (rest.length === 1 && INSTALLERS.has(first))
    return redirect(
      `https://raw.githubusercontent.com/${product.repo}/HEAD/${first}`,
    );
  if (rest.length === 1 && first === "latest")
    return redirect(`${repo}/releases/latest`);
  if (rest.length === 1)
    return redirect(`${repo}/releases/latest/download/${first}`);
  if (rest.length === 3 && first === "download")
    return redirect(`${repo}/releases/download/${tag}/${file}`);
  return text(404, "not found");
}
