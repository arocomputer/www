/**
 * Run the built site locally on both hosts. `wrangler dev` rewrites every
 * request's Host to the first configured route, which would hide e's host
 * routing, so this strips the routes from the build's Worker config and
 * serves it as a plain local Worker: http://localhost:8787 is aro.computer,
 * http://e.localhost:8787 is e.aro.computer, and http://aero.localhost:8787 is
 * aero.aro.computer. Explicit Host headers provide the same routing.
 * Extra arguments pass through to wrangler (`--port 8790`).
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
