import type { Entry, Read } from "./github";

type Value = Entry[] | Read | null;
const entries = new Map<string, { pending: Promise<Value>; bytes: number }>();
const budget = 8 * 1024 * 1024;
let retained = 0;

// Estimate UTF-16 strings and per-entry overhead, not the isolate's heap size.
function bytes(value: Value) {
  if (Array.isArray(value))
    return value.reduce(
      (sum, item) =>
        sum + 128 + 2 * (item.path.length + (item.link?.length ?? 0)),
      0,
    );
  return value?.kind === "text" ? 2 * value.text.length : 0;
}

function trim() {
  for (const [key, item] of entries) {
    if (entries.size <= 400 && retained <= budget) break;
    retained -= item.bytes;
    entries.delete(key);
  }
}

/** Share reads of immutable Git objects until evicted. Failed reads can be retried. */
export function keep<T extends Value>(
  key: string,
  ask: () => Promise<T>,
): Promise<T> {
  const found = entries.get(key);
  if (found) return found.pending as Promise<T>;
  const item = { pending: ask(), bytes: 0 };
  entries.set(key, item);
  trim();
  item.pending.then(
    (value) => {
      if (entries.get(key) !== item) return;
      const size = bytes(value) + 2 * key.length;
      if (size > budget) {
        entries.delete(key);
        return;
      }
      item.bytes = size;
      retained += size;
      trim();
    },
    () => {
      if (entries.get(key) === item) entries.delete(key);
    },
  );
  return item.pending;
}
