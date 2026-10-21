import assert from "node:assert/strict";
import test from "node:test";
import { get } from "node:http";

// Run against the built Worker: `npm run build && node scripts/preview.mjs`.
const origin = process.env.ROUTING_TEST_ORIGIN || "http://localhost:8787";

/** Send explicit Host headers without fetch normalizing them to the connection URL. */
function request(path, host) {
  return new Promise((resolve, reject) => {
    const req = get(
      new URL(path, origin),
      { headers: host ? { host } : {} },
      (response) => {
        response.resume();
        resolve(response);
      },
    );
    req.on("error", reject);
    req.setTimeout(10000, () =>
      req.destroy(new Error("Preview server did not respond")),
    );
  });
}

/** Read one rendered page while preserving the same explicit host behavior. */
function page(path, host) {
  return new Promise((resolve, reject) => {
    const req = get(
      new URL(path, origin),
      { headers: host ? { host } : {} },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (body += chunk));
        response.on("end", () => resolve({ response, body }));
      },
    );
    req.on("error", reject);
    req.setTimeout(10000, () =>
      req.destroy(new Error("Preview server did not respond")),
    );
  });
}

/** Assert a 308 whose Location resolves to the given path, query, and section. */
async function assertRedirect(path, host, pathname, search = "", hash = "") {
  const response = await request(path, host);
  assert.equal(response.statusCode, 308, `${host ?? "apex"} ${path}`);
  const destination = new URL(response.headers.location, origin);
  assert.equal(destination.pathname, pathname);
  assert.equal(destination.search, search);
  assert.equal(destination.hash, hash);
}

/** Assert that a host moves to its canonical replacement without losing the URL. */
async function assertHostRedirect(path, host, destination) {
  const response = await request(path, host);
  assert.equal(response.statusCode, 308, `${host} ${path}`);
  assert.equal(response.headers.location, destination);
}

test("the www host redirects to the canonical Aro host", async () => {
  await assertHostRedirect(
    "/legal",
    "www.aro.computer",
    "https://aro.computer/legal",
  );
});

test("the apex serves the e product page at its canonical route", async () => {
  const { response, body } = await page("/e?from=gallery", "aro.computer");
  assert.equal(response.statusCode, 200);
  assert.match(body, /class="product-frame-hero"/);
  assert.match(body, /href="\/products#e"/);
});

test("the apex serves direct routes and redirects the retired site prefix", async () => {
  for (const path of ["/", "/products", "/writings", "/privacy"]) {
    const response = await request(path);
    assert.equal(response.statusCode, 200, path);
  }
  await assertRedirect("/aro?from=internal", undefined, "/", "?from=internal");
  await assertRedirect(
    "/aro/privacy?from=internal",
    undefined,
    "/privacy",
    "?from=internal",
  );
});

test("the Aro product directory lists current products, not archived Aero", async () => {
  const { response, body } = await page("/products");
  assert.equal(response.statusCode, 200);
  assert.match(body, /href="\/e"/);
  assert.match(body, /href="\/diffuse"/);
  assert.match(
    body,
    /href="https:\/\/wovetui\.com" target="_blank" rel="noopener noreferrer"/,
  );
  assert.doesNotMatch(body, /\bAero\b|aerobrowser\.app/i);
});

test("Aro public files keep their clean root URLs", async () => {
  for (const path of [
    "/touch.png",
    "/icon.svg",
    "/wordmark.svg",
    "/llms.txt",
    "/lockup.svg",
    "/social.png",
    "/robots.txt",
  ]) {
    const response = await request(path);
    assert.equal(response.statusCode, 200, path);
  }
});

test("all retired policy URLs lead to existing sections of the single Privacy page", async () => {
  const { response, body } = await page("/privacy");
  assert.equal(response.statusCode, 200);
  const aroRoutes = [
    ["/legal", ""],
    ["/terms", ""],
    ["/acceptable-use", ""],
    ["/security", "security"],
    ["/report-vulnerability", "security"],
    ["/subprocessors", "sharing"],
    ["/dpa", ""],
  ];
  for (const [path, anchor] of aroRoutes) {
    const hash = anchor ? `#${anchor}` : "";
    await assertRedirect(
      `${path}?from=old`,
      undefined,
      "/privacy",
      "?from=old",
      hash,
    );
    if (anchor) assert.ok(body.includes(`id="${anchor}"`), anchor);
  }
});

test("replaced essays redirect to the writing index without losing query parameters", async () => {
  for (const slug of [
    "room-to-play",
    "tools-worth-keeping",
    "let-it-be-a-file",
    "while-you-wait",
    "the-settings-you-never-open",
    "tell-me-what-happened",
    "where-the-button-was",
    "leaving-something-out",
  ]) {
    await assertRedirect(
      `/writings/${slug}?from=bookmark`,
      undefined,
      "/writings",
      "?from=bookmark",
    );
  }
});

test("MDX publication metadata connects the writing index, article, and sitemap", async () => {
  const path = "/writings/when-a-save-is-really-saved";
  const { body: index } = await page("/writings");
  assert.ok(index.includes(`href="${path}"`));
  assert.ok(index.includes("Engineering"));
  assert.equal((index.match(/class="writing-entry"/g) || []).length, 1);

  const { response, body: article } = await page(path);
  assert.equal(response.statusCode, 200);
  assert.ok(article.includes("When a save is really saved"));
  assert.ok(article.includes('property="article:published_time"'));
  assert.ok(article.includes('class="save-sequence writing-wide"'));
  assert.ok(
    article.includes("https://man7.org/linux/man-pages/man2/fsync.2.html"),
  );

  const { body: sitemap } = await page("/sitemap.xml");
  assert.ok(sitemap.includes(`https://aro.computer${path}`));
  assert.ok(!sitemap.includes("/writings/let-it-be-a-file"));
});

// Every product host is redirect-only, including old pages and static assets.
for (const product of ["diffuse", "e", "wove"]) {
  test(`${product} subdomain redirects every path directly to its Aro product page`, async () => {
    for (const path of [
      "/",
      "/docs/models",
      "/privacy/",
      "/icon.svg",
      "/install.sh",
      "/_astro/old.js",
    ]) {
      await assertHostRedirect(
        `${path}?from=old`,
        `${product}.aro.computer`,
        `https://aro.computer/${product}?from=old`,
      );
    }
  });
  test(`${product} local redirect preserves the preview port`, async () => {
    const response = await request(
      "/docs?from=preview",
      `${product}.localhost:${new URL(origin).port}`,
    );
    assert.equal(response.statusCode, 308);
    assert.equal(
      response.headers.location,
      `${origin}/${product}?from=preview`,
    );
    assert.equal(response.headers["x-content-type-options"], "nosniff");
    const target = await request(`/${product}`);
    assert.equal(target.statusCode, 200);
  });
}

test("former apex e subpaths redirect to the product page", async () => {
  await assertRedirect(
    "/e/docs/models?from=old",
    "aro.computer",
    "/e",
    "?from=old",
  );
});

test("Wove is an unindexed placeholder with a return to its gallery position", async () => {
  const { response, body } = await page("/wove");
  assert.equal(response.statusCode, 200);
  assert.match(body, /class="product-frame-hero"/);
  assert.match(body, /href="\/products#wove"/);
  assert.match(body, /name="robots" content="noindex"/);
  assert.match(body, /rel="canonical" href="https:\/\/aro.computer\/wove"/);
});

test("Aro serves its icon and security policy", async () => {
  const icon = await request("/favicon.ico");
  assert.equal(icon.statusCode, 200);
  assert.match(icon.headers["content-type"], /icon/);
  const { response, body } = await page("/.well-known/security.txt");
  assert.equal(response.statusCode, 200);
  assert.match(body, /https:\/\/aro.computer/);
});

test("unknown Aro pages temporarily redirect home without carrying their query", async () => {
  const response = await request("/definitely-not-a-route?next=/news");
  assert.equal(response.statusCode, 302);
  assert.equal(response.headers.location, "/");
});

test("missing assets retain their error status instead of redirecting to HTML", async () => {
  const response = await request("/missing-image.png");
  assert.equal(response.statusCode, 404);
  assert.equal(response.headers.location, undefined);
});

test("trailing slashes normalize on the Aro host", async () => {
  await assertRedirect("/writings/?page=2", undefined, "/writings", "?page=2");
});

test("unknown API and bundle requests never become homepage redirects", async () => {
  for (const path of ["/api/missing", "/_astro/missing.js"]) {
    const response = await request(path);
    assert.equal(response.statusCode, 404, path);
    assert.equal(response.headers.location, undefined, path);
  }
});

test("renamed public images preserve previously published URLs", async () => {
  for (const [oldPath, newPath] of [
    ["/apple-icon.png", "/touch.png"],
    ["/opengraph-image.png", "/social.png"],
  ]) {
    await assertRedirect(oldPath, undefined, newPath);
    const response = await request(newPath);
    assert.equal(response.statusCode, 200);
    assert.match(response.headers["content-type"], /image\/png/);
  }
});
