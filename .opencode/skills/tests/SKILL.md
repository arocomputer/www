---
name: tests
description: Use when writing, fixing or reviewing tests in the Aro site: API, email, Worker routing, browser, sync and CI infrastructure.
---

# Aro's tests

Tests live under `tests/`, with browser specs in `tests/browser/`. Run a focused test while iterating, then `./x check`.

## Rules

- Add focused tests for behavior worth protecting: one behavior per test. Do not test wording, the framework, or features that are gone.
- Never weaken an assertion to make a failure go away. Fix the cause.
- `./x test` runs the API, email and unit tests. `./x worker` checks Worker routing. `./x infra` runs the Python tests for CI tooling. `./x browser` runs Playwright after `./x build` and needs Chromium from `./x setup`.
- Use synthetic inputs and local fixtures. Do not send real email, change production data or use real secrets.
- Update comments and docs the change touches. Report the focused tests you ran and anything you could not check.
