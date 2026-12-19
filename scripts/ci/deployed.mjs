/** Check the public routes after a production upload. Allow time for rollout. */
import { setTimeout as sleep } from "node:timers/promises";

async function check(url, expected, location) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(10_000),
      });
      try {
        if (response.status !== (location ? 302 : 200))
          throw new Error("HTTP " + response.status);
        if (location && response.headers.get("location") !== location)
          throw new Error("unexpected redirect");
        if (
          expected &&
          !response.headers.get("content-type")?.startsWith(expected)
        )
          throw new Error("unexpected content type");
        if (
          expected === "application/json" &&
          (await response.json()).name !== "Aro API"
        )
          throw new Error("unexpected API identity");
      } finally {
        if (!response.bodyUsed) await response.body?.cancel();
      }
      console.log("OK", url);
      return;
    } catch (error) {
      if (attempt === 3)
        throw new Error("Route check failed for " + url, { cause: error });
      await sleep(5000);
    }
  }
}

await Promise.all([
  check("https://aro.computer/", "text/html"),
  check("https://api.aro.computer/", "application/json"),
  check(
    "https://get.aro.computer/ask/latest",
    null,
    "https://github.com/arocomputer/ask/releases/latest",
  ),
  check("https://blob.aro.computer/ask", "text/html"),
]);
