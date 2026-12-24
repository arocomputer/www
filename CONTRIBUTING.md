# Contributing

aro.computer is the website and API for Aro. Read [AGENTS.md](AGENTS.md) and [README.md](README.md) before changing it.

## Set up

You need Node.js 22.23.4 or newer, Bun 1.5 and Python 3. Nothing needs secrets to build or run locally.

```sh
./x setup          # dependencies, the pre-commit hook, Chromium and pinned CI tools
./x check          # everything CI runs
./x help           # one stage when you only need it
```

`bun run dev` serves the site with live reload. `bun run preview` builds and runs the real Worker, site and API, for routing, headers, forms and `worker.ts`.

## Making a change

- Branch from `main` with a `<type>/<slug>` name, such as `fix/unsubscribe-focus`. Keep one logical change per pull request.
- Open the pull request with [.github/pull_request_template.md](.github/pull_request_template.md). Include the checks you ran and, for visual changes, desktop and phone captures in light and dark.
- Add focused tests for behavior worth protecting. Do not weaken assertions to hide a failure.
- Update comments and docs the change touches. Keep API behavior, the privacy policy wording, consent flows and legal details unchanged unless the task is to change them.
- Never commit, print or screenshot secrets, send real email, or deploy to Cloudflare from your machine. Shipping happens in GitHub Actions after an authorized merge to `main`.
- Keep CI checks and trusted-code boundaries intact. Run `./x workflows` and `./x infra` when changing them.

## Issues

A bug report includes the page URL or API address, steps to reproduce, expected and actual result, and the browser or runtime. Remove secrets, subscriber data and private code before posting. A feature idea says what you are trying to do and what a useful result would look like. Report vulnerabilities privately as [SECURITY.md](SECURITY.md) says.

This repository is proprietary; see [LICENSE](LICENSE).
