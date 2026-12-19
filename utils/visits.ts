/**
 * Keep the route to the current page in this tab's memory, and how far down
 * each page the visitor was when they last left it. Only pathnames belong
 * here, since a query can contain an unsubscribe token.
 */
const trail: string[] = [];
const spots = new Map<string, number>();

/** Returning to an earlier page restores its parent. Guides lead back through their product. */
export function arrived(path: string) {
  if (path === "/") trail.length = 0;
  path = path.replace(/^\/(ask|ai|diffuse)\/docs(?:\/.*)?$/, "/$1");
  const index = trail.indexOf(path);
  if (index < 0) trail.push(path);
  else trail.length = index + 1;
}

/** Read during render, before or after the tracker has recorded this page. */
export function cameFrom(path: string) {
  const index = trail.indexOf(path);
  return index < 0 ? trail.at(-1) : trail[index - 1];
}

/** Remember how far down `path` the visitor is as they leave it. */
export function leaving(path: string, scroll: number) {
  spots.set(path, scroll);
}

/** Where the visitor was on `path` when they left it, if they've been there. */
export function spot(path: string) {
  return spots.get(path);
}
