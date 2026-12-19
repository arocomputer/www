/**
 * blob.aro.computer: Aro's code, files and pictures, read in Aro's design
 * rather than on GitHub. The pages are the website's (app/blob/); this
 * module is the part the Worker needs to send the blob host there.
 *
 *   /                      the website, aro.computer: blob has no page of its own
 *   /REPO                  a repository's own front page, on its default branch
 *   /REPO/PATH             a folder or a file
 *   /REPO@REF/PATH         the same at a branch, tag or commit
 *
 * Only the repositories in REPOS are served. GitHub stays where the files
 * live, so a repository must be public; the pages made from them are kept
 * at Cloudflare's edge (`serveBlob`).
 */

export const ORG = "arocomputer";

/** The repositories blob shows, as they're named on GitHub. */
export const REPOS = ["ask", "ai", "diffuse"];

export const BLOB_HOSTS = new Set(["blob.aro.computer", "blob.localhost"]);

/** Where the blob pages live inside the website, and where they're reached without the blob host (as under `bun run dev`). */
export const BLOB_ROOT = "/blob";

/**
 * The website address a blob-host path is served from, or null when it
 * isn't a blob page, such as the site's scripts and fonts under /_next,
 * which the blob pages load from their own host.
 */
export function blobPath(pathname: string): string | null {
  try {
    const repo = decodeURIComponent(pathname.split("/")[1]).split("@")[0];
    return REPOS.includes(repo) ? BLOB_ROOT + pathname : null;
  } catch {
    return null; // Not valid percent-encoding, such as /%ZZ, so no repository.
  }
}

/** What `serveBlob` keeps pages in and runs work after a response with: the Worker's cache and context. */
export type Keeping = {
  cache: Pick<Cache, "match" | "put">;
  later: (work: Promise<unknown>) => void;
  /** This deploy's id: each deploy keeps its own pages, which name its own scripts. */
  version: string;
  /** Whether this visitor may have a page made now, or has asked for too many. */
  allowed: () => Promise<boolean>;
};

const refreshing = new Set<string>();
const FRESH_SECONDS = 60;
const KEPT_SECONDS = 60 * 60 * 24 * 7;
const FOREVER_SECONDS = 60 * 60 * 24 * 365;
const PINNED = /^\/[^/]+@[0-9a-f]{40}(\/|$)/;

/**
 * Serves a blob page (GET only; `make` asks the website for it) from what
 * Cloudflare's edge keeps, so most visits reach neither the website nor
 * GitHub. A page pinned to a commit is kept for good. A page at a branch is
 * shown as kept, and once it's a minute old it's made again in the
 * background, so pushes show within a minute or so. If making a page fails
 * (GitHub down, or out of calls) the kept copy is shown instead, however
 * old. A visitor who asks for too many pages nobody has kept is turned
 * away (429) before they can spend GitHub's allowance for everyone.
 */
export async function serveBlob(
  request: Request,
  keeping: Keeping,
  make: () => Promise<Response>,
): Promise<Response> {
  const url = new URL(request.url);
  // The Cache API can discard fragments. Keep the rendering inputs in the
  // key's path, hashed so even large Next.js router headers fit.
  const variant = [
    "rsc",
    "next-router-prefetch",
    "next-router-segment-prefetch",
    "next-router-state-tree",
    "next-url",
  ].map((name) => request.headers.get(name));
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(
      JSON.stringify([url.pathname, url.search, ...variant]),
    ),
  );
  const hash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  const key = new Request(
    `${url.origin}/_blob/${encodeURIComponent(keeping.version)}/${hash}`,
  );
  const kept = await keeping.cache.match(key);
  const pinned = PINNED.test(url.pathname);
  const store = async (response: Response) => {
    if (!keepable(response)) return;
    const copy = new Response(response.body, response);
    copy.headers.set("x-blob-made", String(Date.now()));
    copy.headers.set(
      "x-blob-browser",
      response.headers.get("cache-control") ?? "",
    );
    copy.headers.set(
      "cache-control",
      `public, max-age=${pinned ? FOREVER_SECONDS : KEPT_SECONDS}`,
    );
    await keeping.cache.put(key, copy);
  };

  if (kept) {
    const age = (Date.now() - Number(kept.headers.get("x-blob-made"))) / 1000;
    if (!pinned && !(age < FRESH_SECONDS) && !refreshing.has(key.url)) {
      refreshing.add(key.url);
      keeping.later(
        Promise.resolve()
          .then(make)
          .then(store)
          .catch(() => {})
          .finally(() => refreshing.delete(key.url)),
      );
    }
    return shown(kept);
  }

  if (!(await keeping.allowed()))
    return new Response("Too many pages at once; try again in a minute.", {
      status: 429,
      headers: { "retry-after": "60", "content-type": "text/plain" },
    });
  const made = await make();
  if (keepable(made)) keeping.later(store(made.clone()));
  return made;
}

function keepable(response: Response) {
  return (
    (response.status === 200 || response.status === 404) &&
    !response.headers.has("set-cookie")
  );
}

function shown(kept: Response) {
  const response = new Response(kept.body, kept);
  response.headers.set(
    "cache-control",
    kept.headers.get("x-blob-browser") || "no-store",
  );
  response.headers.delete("x-blob-made");
  response.headers.delete("x-blob-browser");
  return response;
}
