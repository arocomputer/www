import assert from "node:assert/strict";
import test from "node:test";
import { get, request as httpRequest } from "node:http";
import { escapeXml } from "../../src/lib/site.ts";

// Run against the built Worker: `npm run build && node scripts/preview.mjs`.
const origin = process.env.ROUTING_TEST_ORIGIN || "http://localhost:8787";

/** Send explicit Host headers without fetch normalizing them to the connection URL. */
function request(path, host, method = "GET", body) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      new URL(path, origin),
      { method, headers: host ? { host } : {} },
      (response) => {
        response.resume();
        resolve(response);
      },
    );
    req.end(body);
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

test("retired e URLs redirect directly to the current catalog with their query", async () => {
  for (const path of [
    "/e",
    "/e/",
    "/e/docs/models",
    "/aro/e",
    "/aro/e/docs/models",
  ]) {
    await assertRedirect(
      `${path}?from=bookmark`,
      "aro.computer",
      "/products",
      "?from=bookmark",
    );
  }
  const response = await request("/e?from=head", "aro.computer", "HEAD");
  assert.equal(response.statusCode, 308);
  assert.equal(response.headers.location, "/products?from=head");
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

test("the product directory lists active products without retired entries", async () => {
  const { response, body } = await page("/products");
  assert.equal(response.statusCode, 200);
  assert.match(body, /href="\/ask"/);
  assert.match(body, /href="\/diffuse"/);
  assert.ok(body.includes('href="https://github.com/arocomputer/search"'));
  assert.ok(body.includes('href="https://github.com/arocomputer/tap"'));
  assert.ok(body.includes('href="https://github.com/fschrhunt/aft"'));
  assert.match(
    body,
    /href="https:\/\/wovetui\.com" target="_blank" rel="noopener noreferrer"/,
  );
  assert.doesNotMatch(body, /href="\/e"|id="e"|\bAero\b|aerobrowser\.app/i);
});

test("retired product pages redirect to their repositories with queries intact", async () => {
  for (const [product, owner] of [
    ["search", "arocomputer"],
    ["tap", "arocomputer"],
    ["aft", "fschrhunt"],
  ]) {
    for (const method of ["GET", "HEAD"]) {
      const response = await request(
        `/${product}?from=legacy`,
        undefined,
        method,
      );
      assert.equal(response.statusCode, 308);
      assert.equal(
        response.headers.location,
        `https://github.com/${owner}/${product}?from=legacy`,
      );
      assert.equal(response.headers["x-content-type-options"], "nosniff");
    }
  }
});

test("local product pages have working covers and return to their gallery positions", async () => {
  for (const product of ["ask", "diffuse"]) {
    const { response, body } = await page(`/${product}`);
    assert.equal(response.statusCode, 200);
    assert.match(body, /name="robots" content="noindex"/);
    assert.ok(
      body.includes(`rel="canonical" href="https://aro.computer/${product}"`),
    );
    assert.ok(body.includes(`href="/products#${product}"`));
    assert.ok(
      body.includes(`href="https://github.com/arocomputer/${product}"`),
    );
    const cover = body.match(/<img[^>]+src="([^"]+)"/);
    assert.ok(cover, `${product} must render its product cover`);
    const image = await request(cover[1]);
    assert.equal(image.statusCode, 200);
    assert.match(image.headers["content-type"], /image\/webp/);
  }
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
for (const product of ["diffuse", "wove"]) {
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

test("the retired e host redirects all paths to the catalog, preserving the local port", async () => {
  for (const path of [
    "/",
    "/docs/models",
    "/privacy/",
    "/install.sh",
    "/_astro/old.js",
  ]) {
    await assertHostRedirect(
      `${path}?from=old`,
      "e.aro.computer",
      "https://aro.computer/products?from=old",
    );
    await assertHostRedirect(
      `${path}?from=old`,
      `e.localhost:${new URL(origin).port}`,
      `${origin}/products?from=old`,
    );
  }
  assert.equal((await request("/products")).statusCode, 200);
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

test("canonical metadata uses clean production URLs and advertises the writings feed", async () => {
  const { body } = await page("/robots?from=assistant");
  assert.match(body, /rel="canonical" href="https:\/\/aro\.computer\/robots"/);
  assert.match(
    body,
    /property="og:url" content="https:\/\/aro\.computer\/robots"/,
  );
  assert.match(
    body,
    /type="application\/rss\+xml"[^>]*href="https:\/\/aro\.computer\/rss\.xml"/,
  );
});

test("document titles share the page-name convention while home stays Aro", async () => {
  for (const [path, title] of [
    ["/privacy", "Privacy"],
    ["/products", "Software"],
    ["/writings", "Writings"],
    ["/ask", "Ask"],
    ["/diffuse", "Diffuse"],
    ["/wove", "Wove"],
    ["/font", "Font"],
    ["/robots", "Robots"],
    ["/unsubscribe", "Unsubscribe"],
    ["/writings/when-a-save-is-really-saved", "When a save is really saved"],
  ]) {
    const { body } = await page(path);
    assert.equal(
      body.match(/<title>(.*?)<\/title>/s)?.[1],
      `${title} - Aro`,
      path,
    );
  }
  for (const path of ["/", "/fr"]) {
    const { body } = await page(path);
    assert.equal(body.match(/<title>(.*?)<\/title>/s)?.[1], "Aro", path);
  }
});

test("structured data connects the company, website, and published article", async () => {
  const { body } = await page("/writings/when-a-save-is-really-saved");
  const data = JSON.parse(
    body.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
  );
  const organization = data["@graph"].find(
    (entry) => entry["@type"] === "Organization",
  );
  const website = data["@graph"].find((entry) => entry["@type"] === "WebSite");
  const article = data["@graph"].find((entry) => entry["@type"] === "Article");
  assert.equal(organization.url, "https://aro.computer/");
  assert.equal(website.publisher["@id"], organization["@id"]);
  assert.equal(article.isPartOf["@id"], website["@id"]);
  assert.equal(article.publisher["@id"], organization["@id"]);
  assert.equal(article.headline, "When a save is really saved");
  assert.equal(article.articleSection, "Engineering");
  assert.equal(article.datePublished, "2026-10-19T00:00:00.000Z");
  assert.equal(article.dateModified, article.datePublished);
  const { body: product } = await page("/diffuse");
  assert.match(product, /name="robots" content="noindex"/);
  assert.doesNotMatch(product, /application\/ld\+json/);
});

test("sitemap dates reflect maintained article metadata rather than build time", async () => {
  const { response, body } = await page("/sitemap.xml");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"], /application\/xml/);
  const entries = [...body.matchAll(/<url>(.*?)<\/url>/gs)].map(
    (match) => match[1],
  );
  for (const path of ["/", "/writings", "/products", "/robots", "/privacy"]) {
    assert.ok(
      entries.some((entry) =>
        entry.includes(`<loc>https://aro.computer${path}</loc>`),
      ),
      path,
    );
  }
  for (const entry of entries) {
    if (entry.includes("/writings/when-a-save-is-really-saved")) {
      assert.match(entry, /<lastmod>2026-10-19T00:00:00.000Z<\/lastmod>/);
    } else {
      assert.doesNotMatch(entry, /<lastmod>/);
    }
  }
  assert.doesNotMatch(
    body,
    /<priority>|<changefreq>|<loc>https:\/\/aro\.computer\/(?:e|diffuse|wove|unsubscribe)<\/loc>/,
  );
});

test("the RSS feed publishes writing summaries with stable article permalinks", async () => {
  const { response, body } = await page("/rss.xml");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"], /application\/rss\+xml/);
  assert.match(body, /<title>When a save is really saved<\/title>/);
  assert.match(
    body,
    /<description>Writing a file, replacing it, and making it durable are three different jobs\.<\/description>/,
  );
  assert.match(
    body,
    /<guid isPermaLink="true">https:\/\/aro\.computer\/writings\/when-a-save-is-really-saved<\/guid>/,
  );
  assert.match(body, /<pubDate>Mon, 19 Oct 2026 00:00:00 GMT<\/pubDate>/);
  assert.doesNotMatch(body, /<lastBuildDate>/);
});

test("the assistant index describes the single site using current products and writings", async () => {
  const { response, body } = await page("/llms.txt");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"], /text\/plain/);
  assert.match(body, /\[Diffuse\]\(https:\/\/aro\.computer\/diffuse\)/);
  assert.match(body, /\[Ask\]\(https:\/\/aro\.computer\/ask\)/);
  assert.match(
    body,
    /\[Search\]\(https:\/\/github\.com\/arocomputer\/search\)/,
  );
  assert.match(body, /\[Wove\]\(https:\/\/wovetui\.com\/?\)/);
  assert.match(
    body,
    /\[When a save is really saved\]\(https:\/\/aro\.computer\/writings\/when-a-save-is-really-saved\)/,
  );
  assert.doesNotMatch(
    body,
    /\[e\]\(|https:\/\/aro\.computer\/e\b|e\.aro\.computer|\bAero\b/,
  );
});

test("robots welcomes all crawlers with one policy and keeps its logo inside comments", async () => {
  const { response, body } = await page("/robots.txt");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"], /text\/plain; charset=utf-8/);
  const rules = body
    .split("\n")
    .map((line) => line.split("#")[0].trim())
    .filter(Boolean);
  assert.deepEqual(rules, [
    "User-agent: *",
    "Allow: /",
    "Sitemap: https://aro.computer/sitemap.xml",
  ]);
  const artwork = body.split("Sitemap: https://aro.computer/sitemap.xml")[1];
  assert.ok(artwork.includes("M"));
  assert.match(artwork, /^[\x20-\x7e\n]+$/);
  assert.ok(
    artwork
      .trim()
      .split("\n")
      .every((line) => line === "#" || line.startsWith("# ")),
  );
});

// Feed and sitemap fields must remain data when article metadata contains XML syntax.
test("XML serialization preserves special characters as text and attribute values", () => {
  assert.equal(
    escapeXml(`A & B < C > D "quoted" 'single'`),
    "A &amp; B &lt; C &gt; D &quot;quoted&quot; &apos;single&apos;",
  );
});

test("the API hostname serves JSON and never exposes website pages or static assets", async () => {
  const { response, body } = await page("/", "api.localhost");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"], /application\/json/);
  assert.equal(response.headers["x-robots-tag"], "noindex, nofollow");
  assert.deepEqual(JSON.parse(body), { name: "Aro API" });
  for (const path of [
    "/privacy",
    "/products",
    "/social.png",
    "/_astro/missing.js",
    "/api/unsubscribe",
    "/missing",
  ]) {
    const { response: missing, body: error } = await page(
      path,
      "api.localhost",
    );
    assert.equal(missing.statusCode, 404, path);
    assert.equal(missing.headers.location, undefined, path);
    assert.deepEqual(JSON.parse(error), { error: "Not found" });
  }
});

test("the API has a host-specific crawl policy", async () => {
  const { response, body } = await page("/robots.txt", "api.localhost");
  assert.equal(response.statusCode, 200);
  assert.equal(body, "User-agent: *\nDisallow: /\n");
  assert.equal(response.headers["x-robots-tag"], "noindex, nofollow");
});

test("aro.computer/api answers as the API and unknown API routes are JSON, not the site's page", async () => {
  const { response, body } = await page("/api");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"], /application\/json/);
  assert.equal(response.headers["x-robots-tag"], "noindex, nofollow");
  assert.equal(response.headers["cache-control"], "no-store");
  assert.deepEqual(JSON.parse(body), { name: "Aro API" });
  assert.equal((await request("/api", undefined, "HEAD")).statusCode, 200);
  const { response: missing, body: error } = await page("/api/nope");
  assert.equal(missing.statusCode, 404);
  assert.match(missing.headers["content-type"], /application\/json/);
  assert.equal(missing.headers.location, undefined);
  assert.deepEqual(JSON.parse(error), { error: "Not found" });
  // The route that already existed is unchanged.
  assert.equal(
    (await request("/api/unsubscribe?token=test-only")).statusCode,
    307,
  );
});

test("API and previously delivered unsubscribe GET links open the website confirmation", async () => {
  for (const [host, path] of [
    ["api.aro.computer", "/unsubscribe"],
    ["api.localhost", "/unsubscribe"],
    [undefined, "/api/unsubscribe"],
  ]) {
    const response = await request(`${path}?token=test-only`, host);
    assert.equal(response.statusCode, 307);
    assert.equal(
      response.headers.location,
      "https://aro.computer/unsubscribe?token=test-only",
    );
    assert.equal(response.headers["referrer-policy"], "no-referrer");
    assert.equal(response.headers["cache-control"], "no-store");
  }
});

test("one-click POSTs reach the endpoint directly on the API and legacy hosts", async () => {
  for (const [host, path] of [
    ["api.localhost", "/unsubscribe"],
    [undefined, "/api/unsubscribe"],
  ]) {
    // An invalid test token can never change consent, with or without local credentials.
    const response = await request(
      `${path}?token=test-only`,
      host,
      "POST",
      "List-Unsubscribe=One-Click",
    );
    assert.ok([400, 503].includes(response.statusCode));
    assert.equal(response.headers.location, undefined);
    assert.equal(response.headers["cache-control"], "no-store");
    assert.equal(response.headers["referrer-policy"], "no-referrer");
    const unsupported = await request(path, host, "DELETE");
    assert.equal(unsupported.statusCode, 405);
    assert.equal(unsupported.headers.allow, "GET, POST");
  }
});

// Language alternatives must lead to real translations, never relabeled English pages.
test("translated homepages keep reciprocal alternatives and their own language identity", async () => {
  const variants = new Map([
    ["en", "/"],
    ["es", "/es"],
    ["fr", "/fr"],
    ["ja", "/ja"],
    ["ar", "/ar"],
  ]);
  for (const [locale, path] of variants) {
    const { response, body } = await page(`${path}?from=language`);
    assert.equal(response.statusCode, 200, path);
    assert.match(
      body,
      new RegExp(
        `<html[^>]*lang="${locale}"[^>]*dir="${locale === "ar" ? "rtl" : "ltr"}"`,
      ),
    );
    assert.ok(
      body.includes(`rel="canonical" href="https://aro.computer${path}"`),
      path,
    );
    for (const [alternate, target] of variants) {
      assert.ok(
        body.includes(
          `hreflang="${alternate}" href="https://aro.computer${target}"`,
        ),
        `${path} -> ${alternate}`,
      );
    }
    assert.ok(
      body.includes('hreflang="x-default" href="https://aro.computer/"'),
    );
    const graph = JSON.parse(
      body.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
    )["@graph"];
    assert.equal(
      graph.find((item) => item["@type"] === "WebPage").inLanguage,
      locale,
    );
    if (locale !== "en")
      assert.doesNotMatch(body, /We build software for all your creations/);
  }
  const { body } = await page("/privacy");
  assert.match(body, /<html[^>]*lang="en"/);
  assert.doesNotMatch(body, /hreflang="(?:es|fr|ja|ar)"/);
});

test("the crawler sitemap connects all homepage translations without inventing translated essays", async () => {
  const { body } = await page("/sitemap.xml");
  assert.match(body, /xmlns:xhtml="http:\/\/www.w3.org\/1999\/xhtml"/);
  const entries = [...body.matchAll(/<url>(.*?)<\/url>/gs)].map(
    (match) => match[1],
  );
  for (const path of ["/", "/es", "/fr", "/ja", "/ar"]) {
    const entry = entries.find((value) =>
      value.startsWith(`<loc>https://aro.computer${path}</loc>`),
    );
    assert.ok(entry, path);
    assert.equal([...entry.matchAll(/<xhtml:link /g)].length, 6);
  }
  for (const entry of entries.filter((value) =>
    value.startsWith("<loc>https://aro.computer/writings"),
  )) {
    assert.doesNotMatch(entry, /hreflang/);
  }
});

// Exercise negotiation through the Worker so redirect and cache behavior are tested together.
test("homepage detection follows browser priorities and cannot cache a visitor's language", async () => {
  const cases = [
    ["es-MX,es;q=0.9,en;q=0.8", "/es"],
    ["fr-CA,fr;q=0.9", "/fr"],
    ["ja-JP,en;q=0.5", "/ja"],
    ["ar-EG,ar;q=0.9", "/ar"],
    ["es;q=0.3,fr;q=0.9", "/fr"],
    ["de-DE,ja;q=0.8,en;q=0.5", "/ja"],
    ["fr;q=0,es;q=0.5", "/es"],
    ["FR-ca,es;q=0.5", "/fr"],
    ["en-GB,fr;q=0.9", null],
    ["de-DE,ko;q=0.8", null],
    ["", null],
    ["*", null],
    ["fr;q=garbage,en", null],
    ["fr;q=2,en", null],
    ["fr;q=0", null],
  ];
  for (const [language, destination] of cases) {
    const response = await fetch(`${origin}/?from=language`, {
      headers: { "Accept-Language": language },
      redirect: "manual",
    });
    assert.equal(response.status, destination ? 302 : 200, language);
    assert.equal(
      response.headers.get("location"),
      destination ? `${destination}?from=language` : null,
      language,
    );
    assert.match(response.headers.get("vary"), /Accept-Language/i);
    assert.match(response.headers.get("cache-control"), /private, no-store/);
  }
  const head = await fetch(`${origin}/`, {
    method: "HEAD",
    headers: { "Accept-Language": "ja" },
    redirect: "manual",
  });
  assert.equal(head.status, 302);
  assert.equal(head.headers.get("location"), "/ja");
  assert.equal(await head.text(), "");
});

test("explicit languages, English override and machine resources bypass detection", async () => {
  for (const path of [
    "/es",
    "/fr",
    "/ja",
    "/ar",
    "/?lang=en",
    "/privacy",
    "/robots.txt",
    "/sitemap.xml",
  ]) {
    const response = await fetch(`${origin}${path}`, {
      headers: { "Accept-Language": "ja-JP" },
      redirect: "manual",
    });
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("location"), null, path);
    if (path === "/?lang=en")
      assert.match(await response.text(), /<html[^>]*lang="en"/);
  }
});
