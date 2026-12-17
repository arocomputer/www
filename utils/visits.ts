/**
 * Keep the route to the current page in this tab's memory. Only pathnames
 * belong here, since a query can contain an unsubscribe token.
 */
const trail: string[] = [];

/** Returning to an earlier page restores its parent. Guides lead back through their product. */
export function arrived(path: string) {
  if (path === "/") trail.length = 0;
  path = path.replace(/^\/(ask|ai)\/docs(?:\/.*)?$/, "/$1");
  const index = trail.indexOf(path);
  if (index < 0) trail.push(path);
  else trail.length = index + 1;
}

/** Read during render, before or after the tracker has recorded this page. */
export function cameFrom(path: string) {
  const index = trail.indexOf(path);
  return index < 0 ? trail.at(-1) : trail[index - 1];
}
