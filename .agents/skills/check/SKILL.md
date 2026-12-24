---
name: check
description: Run the Aro site's checks and fix what they find.
disable-model-invocation: true
---

# Checks

Run `./x check` from the repository root. Fix failures starting with the narrowest stage: `./x format`, `./x workflows`, `./x infra`, `./x lint`, `./x typecheck`, `./x test`, `./x build`, `./x worker`, `./x browser`. Run `./x setup` once per checkout to install dependencies, Chromium and the pinned workflow tools.

Keep each fix focused on the failure. For changes that affect the site, check the change in a browser in light and dark, desktop and phone. Rerun every stage that failed and report what passed, what was skipped and any limitation.
