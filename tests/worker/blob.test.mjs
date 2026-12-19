import assert from "node:assert/strict";
import test from "node:test";
const { routeRequest } = await import("../../api/hosts.ts");
const site = async (request) => new Response(new URL(request.url).pathname);

async function visit(host, path, method = "GET") {
  const response = await routeRequest(
    new Request(`https://${host}${path}`, { method, headers: { host } }),
    {},
    site,
  );
  return {
    status: response.status,
    location: response.headers.get("location"),
    body: await response.text(),
  };
}

test("repository paths on the blob host reach the blob pages", async () => {
  assert.equal((await visit("blob.localhost", "/ask")).body, "/blob/ask");
  assert.equal(
    (await visit("blob.localhost", "/ask@v0.1.0/src/main.rs")).body,
    "/blob/ask@v0.1.0/src/main.rs",
  );
});

test("the blob host's own scripts and unknown repositories go to the site unchanged", async () => {
  assert.equal(
    (await visit("blob.localhost", "/_next/static/a.js")).body,
    "/_next/static/a.js",
  );
  assert.equal((await visit("blob.localhost", "/secret")).body, "/secret");
  assert.equal((await visit("blob.localhost", "/%ZZ")).body, "/%ZZ");
});

test("the blob pages on the main site redirect to the blob host", async () => {
  const moved = await visit("aro.computer", "/blob/ask/README.md?x=1");
  assert.equal(moved.status, 308);
  assert.equal(moved.location, "https://blob.aro.computer/ask/README.md?x=1");
  assert.equal(
    (await visit("aro.computer", "/blob")).location,
    "https://aro.computer/",
  );
  assert.equal((await visit("aro.computer", "/blobby")).body, "/blobby");
});

test("the bare blob host has no page of its own and goes to the website", async () => {
  const bare = await visit("blob.localhost", "/");
  assert.equal(bare.status, 302);
  assert.equal(bare.location, "https://aro.computer/");
});

const { serveBlob } = await import("../../api/blob.ts");

function edge({ allowed = true } = {}) {
  const stored = new Map();
  const pending = [];
  const keeping = {
    cache: {
      async match(key) {
        const kept = stored.get(key.url.split("#")[0]);
        return kept && new Response(kept.body, kept);
      },
      async put(key, response) {
        stored.set(key.url.split("#")[0], {
          body: await response.text(),
          status: response.status,
          headers: response.headers,
        });
      },
    },
    later: (work) => pending.push(work),
    version: "v1",
    allowed: async () => allowed,
  };
  const site = { made: 0, answer: () => new Response("page " + site.made) };
  const visit = async (path, headers = {}) => {
    const response = await serveBlob(
      new Request("https://blob.aro.computer" + path, { headers }),
      keeping,
      async () => {
        site.made++;
        return site.answer();
      },
    );
    const body = await response.text();
    await Promise.all(pending.splice(0));
    return { status: response.status, body };
  };
  return { visit, site, stored };
}

test("a page pinned to a commit is made once and kept", async () => {
  const { visit, site } = edge();
  const path = "/ask@" + "a".repeat(40) + "/README.md";
  assert.equal((await visit(path)).body, "page 1");
  assert.equal((await visit(path)).body, "page 1");
  assert.equal(site.made, 1);
});

test("a branch page past a minute old is shown as kept and made again behind it", async () => {
  const { visit, site, stored } = edge();
  await visit("/ask/README.md");
  for (const kept of stored.values())
    kept.headers.set("x-blob-made", String(Date.now() - 61_000));
  assert.equal((await visit("/ask/README.md")).body, "page 1");
  assert.equal(site.made, 2);
  assert.equal((await visit("/ask/README.md")).body, "page 2");
});

test("while pages can't be made, the kept copy is still shown", async () => {
  const { visit, site, stored } = edge();
  await visit("/ask");
  for (const kept of stored.values()) kept.headers.set("x-blob-made", "0");
  site.answer = () => new Response("GitHub is down", { status: 500 });
  assert.equal((await visit("/ask")).body, "page 1");
  assert.equal((await visit("/ask")).body, "page 1");
});

test("a visitor over the limit is turned away from pages nobody has kept", async () => {
  const { visit, site } = edge({ allowed: false });
  assert.equal((await visit("/ask@nope")).status, 429);
  assert.equal(site.made, 0);
});

test("HTML and React navigation requests keep distinct pages for the same URL", async () => {
  const { visit, site } = edge();
  assert.equal((await visit("/ask")).body, "page 1");
  assert.equal((await visit("/ask", { rsc: "1" })).body, "page 2");
  assert.equal((await visit("/ask")).body, "page 1");
  assert.equal(site.made, 2);
});

test("overlapping stale reads share one refresh and release the key on failure", async () => {
  const { visit, site, stored } = edge();
  await visit("/ask");
  for (const kept of stored.values()) kept.headers.set("x-blob-made", "0");
  const refresh = Promise.withResolvers();
  const started = Promise.withResolvers();
  site.answer = () => {
    started.resolve();
    return refresh.promise;
  };
  const first = visit("/ask");
  await started.promise;
  const other = await visit("/ask");
  refresh.reject(new Error("offline"));
  assert.equal((await first).body, other.body);
  assert.equal(site.made, 2);
  site.answer = () => new Response("fresh");
  await visit("/ask");
  assert.equal((await visit("/ask")).body, "fresh");
});

test("the retained text budget evicts old files without evicting recent reads", async () => {
  const { keep } = await import("../../app/blob/cache.ts");
  let reads = 0;
  const file = async () => {
    reads++;
    return { kind: "text", text: "a".repeat(900_000) };
  };
  for (let i = 0; i < 5; i++) await keep("file " + i, file);
  await keep("file 4", file);
  assert.equal(reads, 5);
  await keep("file 0", file);
  assert.equal(reads, 6);
});
