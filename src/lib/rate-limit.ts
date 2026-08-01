// Rate limiting for public endpoints that cost us something to serve.
//
// The obvious implementation — a module-scope Map — does not work on Vercel.
// Route handlers run in serverless instances: the Map is per-instance, dies on
// cold start, and is not shared between the instances Vercel spins up under
// load. That is precisely when a limit matters, so an attacker gets `max`
// requests *per instance* and raises the ceiling just by going parallel.
//
// So: durable, shared counters in Redis when configured, and a best-effort
// in-process fallback when not. Upstash is spoken over its REST API with plain
// fetch rather than an SDK — same shape as the Resend calls, no new dependency,
// and it works on every runtime.
//
// Env (optional; unset means the in-memory fallback):
//   UPSTASH_REDIS_REST_URL
//   UPSTASH_REDIS_REST_TOKEN

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export const isDurable = Boolean(REDIS_URL && REDIS_TOKEN);

type Options = {
  /** Bucket name, so different endpoints never share a counter. */
  name: string;
  /** Caller identity — usually the client IP. */
  id: string;
  max: number;
  windowMs: number;
};

// Fixed windows keyed by time bucket. The key changes every window and carries
// its own TTL, so counters expire on their own — no sweep, and no reliance on
// `PEXPIRE ... NX`, whose availability varies by Redis version.
function bucketFor(windowMs: number) {
  const now = Date.now();
  const index = Math.floor(now / windowMs);
  return { index, retryAfter: Math.ceil(((index + 1) * windowMs - now) / 1000) };
}

// ── In-memory fallback ───────────────────────────────────────────────────────
// Only as good as one instance's view, so it also enforces a global ceiling:
// without it, rotating IPs walks straight past a per-IP limit. The ceiling is
// far above real contact-form traffic and far below what abuse looks like.
const GLOBAL_MULTIPLIER = 12;

const counters = new Map<string, number>();
let memoBucket = -1;

function memoryLimit({ name, id, max, windowMs }: Options) {
  const { index, retryAfter } = bucketFor(windowMs);

  // New window: drop everything. This is also what keeps the Map from growing
  // without bound — the previous implementation never evicted expired entries,
  // so a long-lived instance leaked memory on every unique client IP.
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
  if (typeof count !== "number") throw new Error("upstash: malformed pipeline reply");

  return count > max ? retryAfter : null;
}

/**
 * Returns seconds to wait, or null when the request is within the limit.
 *
 * Fails **open** on a Redis error: a limiter outage should not take the contact
 * form down with it. The worst case is unmetered submissions for the duration
 * of the outage, which is a better failure than rejecting real people — but it
 * is logged, because silently degrading to no protection is how this stops
 * being noticed.
 */
export async function rateLimit(options: Options): Promise<number | null> {
  if (!isDurable) return memoryLimit(options);
  try {
    return await redisLimit(options);
  } catch (err) {
    console.error("rate-limit: durable backend unavailable, failing open:", err);
    return null;
  }
}
