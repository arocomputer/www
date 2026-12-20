import { BLOB_ROOT, ORG, REPOS } from "@/api/blob";

/**
 * blob's addresses, shared by its server pages and its client parts: reading
 * one (`place`), writing one (`address`), and the same place on GitHub
 * (`github`). The scheme is in api/blob.ts.
 */

/** Git's name for a repository's default branch, whatever it's called. Saves asking GitHub on every page. */
export const DEFAULT_REF = "HEAD";

/** A repository's name as a title shows it: Ask, Ai. */
export function named(repo: string) {
  return repo[0].toUpperCase() + repo.slice(1);
}

/** Files blob shows as pictures rather than as text. */
export const PICTURES = /\.(png|jpe?g|gif|webp|avif|ico|bmp|svg)$/i;

/** Where a blob page is: a repository, a branch, tag or commit, and a path inside it ("" for the top). */
export type Place = { repo: string; ref: string; path: string };

/**
 * What a branch, tag or commit id can look like, checked before GitHub is
 * asked about it: a made-up one is turned away without spending a call.
 */
const REF = /^(?!.*\.\.)\w[\w.-]{0,99}$/;

/** The place a page's path segments name, or null if they name no repository blob shows. */
export function place(segments: string[]): Place | null {
  if (!segments.length) return null;
  const [head, ...rest] = segments.map((segment) => {
    try {
      return decodeURIComponent(segment);
    } catch {
      return segment;
    }
  });
  const at = head.indexOf("@");
  const repo = at < 0 ? head : head.slice(0, at);
  const ref = at < 0 ? DEFAULT_REF : head.slice(at + 1);
  if (!REPOS.includes(repo) || !REF.test(ref)) return null;
  return { repo, ref, path: rest.filter(Boolean).join("/") };
}

/**
 * The blob address of a place. `base` is "" on the blob host and "/blob"
 * where the pages are reached inside the website (`bun run dev`). The
 * default branch is left out, so everyday links stay short.
 */
export function address(base: string, { repo, ref, path }: Place) {
  const head =
    ref === DEFAULT_REF ? repo : `${repo}@${encodeURIComponent(ref)}`;
  const tail = path
    ? "/" + path.split("/").map(encodeURIComponent).join("/")
    : "";
  return `${base}/${head}${tail}`;
}

/**
 * The open page's address as `address("", …)` writes it, from `usePathname()`.
 * On the blob host the server renders a page at its path inside the website,
 * under BLOB_ROOT (api/hosts.ts), while the browser shows it without, so
 * compare this, not the raw path: then the server's render and the
 * browser's agree.
 */
export function local(pathname: string) {
  return pathname === BLOB_ROOT || pathname.startsWith(`${BLOB_ROOT}/`)
    ? pathname.slice(BLOB_ROOT.length)
    : pathname;
}

/** The same place on GitHub: the repository's front page, a folder, or a file. */
export function github({ repo, ref, path }: Place, folder: boolean) {
  const home = `https://github.com/${ORG}/${repo}`;
  if (!path) return ref === DEFAULT_REF ? home : `${home}/tree/${ref}`;
  const parts = path.split("/").map(encodeURIComponent).join("/");
  return `${home}/${folder ? "tree" : "blob"}/${ref}/${parts}`;
}
