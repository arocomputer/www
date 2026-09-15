import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../../src/app/(products)/e/install.sh/route.ts";

/** The public install URL serves only shell scripts and fails closed on upstream errors. */
test("installer preserves the maintained script and marks it as plain text", async (t) => {
  const script = "#!/bin/sh\necho installer\n";
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(
      url,
      "https://raw.githubusercontent.com/intuitums/e/main/install.sh",
    );
    return new Response(script);
  });
  const response = await GET();
  assert.equal(response.status, 200);
  assert.equal(await response.text(), script);
  assert.equal(
    response.headers.get("content-type"),
    "text/plain; charset=utf-8",
  );
});

for (const [label, upstream] of [
  ["error response", new Response("failure", { status: 500 })],
  ["HTML response", new Response("<html>error</html>")],
]) {
  test(`installer rejects an upstream ${label}`, async (t) => {
    t.mock.method(globalThis, "fetch", async () => upstream);
    const response = await GET();
    assert.equal(response.status, 502);
    assert.equal(response.headers.get("cache-control"), "no-store");
  });
}
