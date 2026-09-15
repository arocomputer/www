/** Rate limits use shared Redis counters when configured, otherwise per-instance memory. */
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export const isDurable = Boolean(REDIS_URL && REDIS_TOKEN);

type Options = {
  /** Bucket name, so different endpoints never share a counter. */
  name: string;
  /** Caller identity, usually the client IP. */
  id: string;
  max: number;
  windowMs: number;
};

/** Compute the fixed time window and its remaining retry delay. */
function bucketFor(windowMs: number) {
  const now = Date.now();
  const index = Math.floor(now / windowMs);
  return {
    index,
    retryAfter: Math.ceil(((index + 1) * windowMs - now) / 1000),
  };
}

const GLOBAL_MULTIPLIER = 12;

const counters = new Map<string, number>();
let memoBucket = -1;

/** Limit one instance by caller and total request count; reset each window. */
function memoryLimit({ name, id, max, windowMs }: Options) {
  const { index, retryAfter } = bucketFor(windowMs);

  // Clear the previous window to bound memory use.
  if (index !== memoBucket) {
    counters.clear();
    memoBucket = index;
  }

  const globalKey = `${name}:*`;
  const total = (counters.get(globalKey) ?? 0) + 1;
  counters.set(globalKey, total);
  if (total > max * GLOBAL_MULTIPLIER) return retryAfter;

  const key = `${name}:${id}`;
  const count = (counters.get(key) ?? 0) + 1;
  counters.set(key, count);
  return count > max ? retryAfter : null;
}

// ── Durable path ─────────────────────────────────────────────────────────────
/** Increment a shared counter and expire it after the request window. */
async function redisLimit({ name, id, max, windowMs }: Options) {
  const { index, retryAfter } = bucketFor(windowMs);
  const key = `rl:${name}:${id}:${index}`;

  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["PEXPIRE", key, windowMs],
    ]),
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`upstash ${res.status}`);
  const body = (await res.json()) as { result?: number; error?: string }[];
  const count = body?.[0]?.result;
  if (typeof count !== "number")
    throw new Error("upstash: malformed pipeline reply");

  return count > max ? retryAfter : null;
}

/** Return a retry delay or null. Redis errors are logged and allow the request. */
export async function rateLimit(options: Options): Promise<number | null> {
  if (!isDurable) return memoryLimit(options);
  try {
    return await redisLimit(options);
  } catch (err) {
    console.error(
      "rate-limit: durable backend unavailable, failing open:",
      err,
    );
    return null;
  }
}
