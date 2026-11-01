import assert from "node:assert/strict";
import test from "node:test";
import { createHmac } from "node:crypto";

const { diffuseResponse, verifyGitHubSignature } =
  await import("../../src/server/diffuse.ts");

// GitHub's documented example, recomputed here rather than trusted as a constant.
const SECRET = "It's a Secret to Everybody";
const BODY = "Hello, World!";
const DOCUMENTED =
  "sha256=757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17";
const sign = (secret, body) =>
  `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
const bytes = (text) => new TextEncoder().encode(text);
const headers = { "Cache-Control": "no-store" };

/** POST the webhook with the given body and headers under this secret. */
function webhook(secret, body, extra = {}) {
  return diffuseResponse(
    new Request("https://api.aro.computer/diffuse/github/webhook", {
      method: "POST",
      body,
      headers: { "X-GitHub-Event": "push", ...extra },
    }),
    secret,
    headers,
  );
}

test("signature verification accepts GitHub's documented vector and rejects every tamper", async () => {
  assert.equal(sign(SECRET, BODY), DOCUMENTED);
  assert.equal(
    await verifyGitHubSignature(SECRET, bytes(BODY), DOCUMENTED),
    true,
  );
  assert.equal(
    await verifyGitHubSignature(SECRET, bytes("Hello, World?"), DOCUMENTED),
    false,
  );
  assert.equal(
    await verifyGitHubSignature("wrong secret", bytes(BODY), DOCUMENTED),
    false,
  );
  assert.equal(await verifyGitHubSignature(SECRET, bytes(BODY), null), false);
  assert.equal(
    await verifyGitHubSignature(SECRET, bytes(BODY), DOCUMENTED.slice(7)),
    false,
  );
});

test("the webhook acknowledges signed deliveries: ping is 200 and other events 202", async () => {
  const ping = await webhook(SECRET, BODY, {
    "X-Hub-Signature-256": DOCUMENTED,
    "X-GitHub-Event": "ping",
    "X-GitHub-Delivery": "00000000-0000-4000-8000-000000000000",
  });
  assert.equal(ping.status, 200);
  assert.deepEqual(await ping.json(), { ok: true });
  assert.equal(ping.headers.get("cache-control"), "no-store");
  const push = await webhook(SECRET, BODY, {
    "X-Hub-Signature-256": DOCUMENTED,
  });
  assert.equal(push.status, 202);
  assert.deepEqual(await push.json(), { accepted: true });
});

test("the webhook rejects missing, malformed, and wrong signatures with 401", async () => {
  for (const extra of [
    {},
    { "X-Hub-Signature-256": DOCUMENTED.slice(7) },
    { "X-Hub-Signature-256": sign("wrong secret", BODY) },
    { "X-Hub-Signature-256": sign(SECRET, "Hello, World?") },
  ]) {
    const response = await webhook(SECRET, BODY, extra);
    assert.equal(response.status, 401, JSON.stringify(extra));
  }
});

test("an unconfigured secret answers 503 without verifying anything", async () => {
  for (const secret of [undefined, ""]) {
    const response = await webhook(secret, BODY, {
      "X-Hub-Signature-256": DOCUMENTED,
    });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "not configured" });
  }
});

test("bodies over one mebibyte are refused before signature checks", async () => {
  const large = "x".repeat(1024 * 1024 + 1);
  const response = await webhook(SECRET, large, {
    "X-Hub-Signature-256": sign(SECRET, large),
  });
  assert.equal(response.status, 413);
  const exact = "x".repeat(1024 * 1024);
  const accepted = await webhook(SECRET, exact, {
    "X-Hub-Signature-256": sign(SECRET, exact),
  });
  assert.equal(accepted.status, 202);
});

test("non-POST webhook requests get 405 with Allow: POST", async () => {
  const response = await diffuseResponse(
    new Request("https://api.aro.computer/diffuse/github/webhook"),
    SECRET,
    headers,
  );
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "POST");
});

test("setup and callback redirect to the Diffuse home without their query", async () => {
  for (const path of ["/diffuse/github/setup", "/diffuse/github/callback"]) {
    const response = await diffuseResponse(
      new Request(
        `https://api.aro.computer${path}?code=oauth-code&installation_id=1`,
      ),
      undefined,
      headers,
    );
    assert.equal(response.status, 302, path);
    assert.equal(
      response.headers.get("location"),
      "https://diffuse.aro.computer/",
    );
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});

test("health answers GET and HEAD; unknown Diffuse paths are JSON 404s", async () => {
  for (const path of ["/diffuse", "/diffuse/health"]) {
    const response = await diffuseResponse(
      new Request(`https://api.aro.computer${path}`),
      undefined,
      headers,
    );
    assert.equal(response.status, 200, path);
    assert.deepEqual(await response.json(), { status: "ok" });
    const head = await diffuseResponse(
      new Request(`https://api.aro.computer${path}`, { method: "HEAD" }),
      undefined,
      headers,
    );
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");
  }
  const missing = await diffuseResponse(
    new Request("https://api.aro.computer/diffuse/github"),
    undefined,
    headers,
  );
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: "Not found" });
});
