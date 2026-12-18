import "server-only";
import { ORG } from "@/api/blob";

/**
 * Everything blob reads from GitHub: a branch or tag's commit, a commit's
 * whole tree, a file's bytes, and a repository's description.
 *
 * A commit never changes, so whatever is read by commit (a tree, a file) is
 * kept for good: in this server's memory, and at Cloudflare's edge through
 * the `cf` cache settings, which only the Worker reads. A branch moves, so
 * which commit it names is asked again after a minute. Without a token
 * GitHub allows 60 API calls an hour from one address; set GITHUB_TOKEN on
 * the Worker (.env.example) for 5,000. Files come from
 * raw.githubusercontent.com, which doesn't count against either.
 */

/**
 * One file or folder in a tree; `size` is a file's, in bytes. A symlink
 * that leads somewhere in the repository has `link`, the path it leads to,
 * and takes that file or folder's type and size.
 */
export type Entry = {
  path: string;
  type: "blob" | "tree";
  size?: number;
  link?: string;
};

/** What `read` gives back: a file's bytes, or why there are none. */
export type Read =
  { kind: "text"; text: string } | { kind: "binary" } | { kind: "large" };

/** Files larger than this aren't read at all, only offered as a download. */
export const LARGEST = 1_000_000;

const BRANCH_SECONDS = 60;
const FOREVER = 60 * 60 * 24 * 365;

const kept = new Map<string, Promise<unknown>>();
const KEEP = 400;

function keep<T>(key: string, ask: () => Promise<T>): Promise<T> {
  const found = kept.get(key);
  if (found) return found as Promise<T>;
  const asked = ask().catch((error) => {
    kept.delete(key);
    throw error;
  });
  if (kept.size >= KEEP) kept.delete(kept.keys().next().value!);
  kept.set(key, asked);
  return asked;
}

function github(url: string, seconds: number, accept?: string) {
  const headers: Record<string, string> = { "User-Agent": "aro-blob" };
  if (accept) headers.Accept = accept;
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(url, {
    headers,
    next: { revalidate: seconds },
    cf: { cacheTtl: seconds, cacheEverything: true },
  } as RequestInit);
}

const api = (repo: string, rest: string) =>
  `https://api.github.com/repos/${ORG}/${repo}${rest}`;

const COMMIT = /^[0-9a-f]{40}$/;

const named = new Map<string, string>();

/**
 * The commit a branch, tag or commit id names, or null if it names none.
 * If GitHub fails to answer, the commit the ref named last time stands in.
 */
export async function commit(repo: string, ref: string) {
  if (COMMIT.test(ref)) return ref;
  const key = `${repo}@${ref}`;
  const response = await github(
    api(repo, `/commits/${encodeURIComponent(ref)}`),
    BRANCH_SECONDS,
    "application/vnd.github.sha",
  ).catch(() => null);
  if (response?.status === 404 || response?.status === 422) return null;
  if (!response?.ok) {
    const last = named.get(key);
    if (last) return last;
    throw new Error(`GitHub answered ${response?.status ?? "nothing"}`);
  }
  const sha = (await response.text()).trim();
  named.set(key, sha);
  return sha;
}

/** Git's mode for a symlink, whose bytes are the path it points to. */
const SYMLINK = "120000";

/**
 * Every file and folder at a commit, each symlink followed to what it
 * points at (`Entry.link`), or null if there's no such commit. A symlink
 * that leads outside the repository or to nothing stays a plain file,
 * showing the path it holds.
 */
export function tree(repo: string, sha: string) {
  return keep(`tree ${repo} ${sha}`, async (): Promise<Entry[] | null> => {
    const response = await github(
      api(repo, `/git/trees/${sha}?recursive=1`),
      FOREVER,
    );
    if (response.status === 404 || response.status === 422) return null;
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const listed = (
      (await response.json()) as { tree: (Entry & { mode: string })[] }
    ).tree.filter((entry) => entry.type === "blob" || entry.type === "tree");
    const found = new Map(listed.map((entry) => [entry.path, entry]));
    const targets = new Map(
      await Promise.all(
        listed
          .filter((entry) => entry.mode === SYMLINK)
          .map(async ({ path }) => {
            const bytes = await github(raw(repo, sha, path), FOREVER);
            return [
              path,
              bytes.ok ? (await bytes.text()).trim() : "/",
            ] as const;
          }),
      ),
    );
    const jump = (path: string) => {
      const target = targets.get(path);
      if (target === undefined) return undefined;
      return join(path.split("/").slice(0, -1).join("/"), target);
    };
    return listed.map(({ path, type, size, mode }): Entry => {
      if (mode !== SYMLINK) return { path, type, size };
      const link = walk(path, (at) => found.has(at), jump);
      const target = link === null ? undefined : found.get(link);
      if (link === null || !target) return { path, type, size };
      return { path, type: target.type, size: target.size, link };
    });
  });
}

/**
 * Where a path really leads: `entries`' symlinks followed, as in a folder
 * that's a link, on the way. Null if it leads nowhere in the repository.
 */
export function follow(entries: Entry[], path: string) {
  if (!path) return path;
  const found = new Map(entries.map((entry) => [entry.path, entry]));
  return walk(
    path,
    (at) => found.has(at),
    (at) => found.get(at)?.link,
  );
}

function walk(
  path: string,
  exists: (path: string) => boolean,
  jump: (path: string) => string | null | undefined,
) {
  let parts = path.split("/");
  for (let hops = 0, n = 1; n <= parts.length;) {
    const here = parts.slice(0, n).join("/");
    const to = jump(here);
    if (to === undefined) {
      if (!exists(here)) return null;
      n++;
      continue;
    }
    if (to === null || ++hops > 40) return null;
    parts = [...(to ? to.split("/") : []), ...parts.slice(n)];
    if (!parts.length) return "";
    n = 1;
  }
  return parts.join("/");
}

function join(folder: string, target: string) {
  if (target.startsWith("/")) return null;
  const parts = folder ? folder.split("/") : [];
  for (const part of target.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (!parts.length) return null;
      parts.pop();
    } else parts.push(part);
  }
  return parts.join("/");
}

/** Where GitHub serves a file's bytes, by commit, for pictures and downloads. */
export function raw(repo: string, sha: string, path: string) {
  const parts = path.split("/").map(encodeURIComponent).join("/");
  return `https://raw.githubusercontent.com/${ORG}/${repo}/${sha}/${parts}`;
}

/** A file's text (a symlink's target's), unless it's too large to show or isn't text. */
export function read(repo: string, sha: string, entry: Entry): Promise<Read> {
  if ((entry.size ?? 0) > LARGEST) return Promise.resolve({ kind: "large" });
  const path = entry.link ?? entry.path;
  return keep(`read ${repo} ${sha} ${path}`, async () => {
    const response = await github(raw(repo, sha, path), FOREVER);
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    // A NUL in the first few kilobytes is how Git itself tells binary files.
    if (bytes.subarray(0, 8000).includes(0)) return { kind: "binary" };
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      return { kind: "text", text };
    } catch {
      return { kind: "binary" };
    }
  });
}

/** A repository's one-line description, or null if it has none or GitHub won't say. */
export async function description(repo: string) {
  const response = await github(api(repo, ""), 60 * 60);
  if (!response.ok) return null;
  return ((await response.json()) as { description: string | null })
    .description;
}
