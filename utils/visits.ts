/**
 * Which page of this site the visitor came from, so a back link can name it.
 * Only the path is kept, never a query (the unsubscribe page's link carries a
 * token), and only in this tab's memory. `VisitTracker` keeps it current; read
 * it with `cameFrom()`.
 */
let current: string | null = null;
let from: string | null = null;

/** The page the visitor was on before this one, or null if they arrived from elsewhere. */
export function cameFrom() {
  return from;
}

/** Call when the visitor is about to leave `current` for another page here. */
export function leaving() {
  from = current;
}

/** Call once a page has shown, with its path. */
export function arrived(path: string) {
  current = path;
}
