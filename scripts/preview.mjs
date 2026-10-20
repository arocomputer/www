/**
 * Serve the built Worker with real Host headers for routing checks. Strip the
 * configured routes so Wrangler does not replace Host with the first domain.
 * localhost serves Aro; product.localhost redirects to its local product page.
 * Extra arguments pass through to Wrangler (for example, --port 8790).
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const source = "dist/server/wrangler.json";
const config = JSON.parse(readFileSync(source, "utf8"));
delete config.routes;
const target = "dist/server/wrangler.preview.json";
writeFileSync(target, JSON.stringify(config));
const result = spawnSync(
  "npx",
  ["wrangler", "dev", "--config", target, ...process.argv.slice(2)],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
