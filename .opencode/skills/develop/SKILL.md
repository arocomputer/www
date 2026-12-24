---
name: develop
description: Use when running, debugging or changing aro.computer: Next.js pages, the API, the Worker, email or build scripts.
---

# Developing aro.computer

Read `AGENTS.md`, `README.md` and the comment at the top of each file you touch. Pages keep their own pieces with them; only what two pages use moves into `components/` or `utils/`.

## Rules

- `bun run dev` is for design work. It skips the Worker. Use `bun run preview` for routing, headers, forms or `worker.ts`, because `wrangler dev` replaces the Host header.
- A POST must never touch static files, and `run_worker_first` in `wrangler.jsonc` keeps the API host ahead of site files. Keep the OpenNext asset settings beside it.
- `open-next.config.ts` sets `buildCommand` to `bunx next build` to stop the build loop. Leave it, and keep `agentRules` and `agentUpgrade` off in `next.config.ts`.
- Keep the API behavior, the privacy policy wording, consent flows and legal names as they are unless the task is to change them. When the policy changes, change its date.
- Never deploy to Cloudflare from your machine. Shipping happens in GitHub Actions after an authorized merge to `main`.
- Write files and folders as one lowercase word where no tool requires another name. Give modules, components and functions a short note on what they are for; do not narrate line by line.

## Commands

```sh
./x setup
bun run dev
bun run preview
./x check
./x help
```

Report the focused commands you ran and any check or browser you could not run.
