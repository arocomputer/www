# Working on Aro

This repo is aro.computer: a Next.js site and a small API, served together by one
Cloudflare Worker. This file is how to work here well. `CLAUDE.md` is a symlink
to it, so there's one copy.

Read the [README](README.md) first for setup and the layout. Everything else
lives beside the code it describes, in the comment at the top of each file:

- How a request is served: `worker.ts`, then `api/hosts.ts`, which sends each
  host to the API, the download address (`api/get.ts`), a Go import path
  (`api/go.ts`), the code reader
  (`api/blob.ts`, whose pages are the website's `app/blob/`), or the website.
- Email, campaigns and unsubscribing: `api/email/`. Variables: `.env.example`.
- The separate `diffuse` Worker in `arocomputer/diffuse` owns the GitHub App endpoints.
- Deploys, CI and the docs sync: `.github/workflows/`. What protects the
  repository: [SECURITY.md](SECURITY.md#how-the-repository-protects-itself).
- How things look and move: [Design](#design) below, then the tokens and their
  values in `app/globals.css`.

Comments can drift. Check what they claim against the code before you lean on
it.

## Where things go

| You want to…                      | Look in                                                                                         |
| --------------------------------- | ----------------------------------------------------------------------------------------------- |
| Add a paper                       | `app/papers/<slug>/page.tsx`, then `utils/papers.tsx` ([Adding a page](#adding-a-page))         |
| Change a page                     | `app/<page>/`: its `page.tsx`, CSS module, data, and `components/`                              |
| Add a page                        | `app/<name>/page.tsx`, then `PAGES` in `utils/site.ts` ([Adding a page](#adding-a-page))        |
| Change something every page uses  | `components/`, or the tokens in `app/globals.css`                                               |
| Change a colour                   | `app/assets/colors.css`, then the tokens that use it                                            |
| Change the homepage drawing       | `app/(home)/components/plane.tsx`, with the bench and plane's parts in `components/workshop.ts` |
| Change the picture a link shows   | `scripts/preview.mjs`, then run it as its comment says                                          |
| Draw a page's technical drawing   | `components/still.tsx`, drawn with the `isometric` skill below                                  |
| Change Aro Font (/font)           | `scripts/font.py`, then run it as its comment says; it writes `public/aro.ttf` and the specimen |
| Change the site's typeface        | `scripts/inter.py`, which cuts Inter to what the site uses, then `app/layout.tsx`               |
| Add or change a skill             | `.agents/skills/<name>/SKILL.md` ([Skills](#skills))                                            |
| Change routing between hosts      | `api/hosts.ts` (tested in `tests/worker/`)                                                      |
| Add a product to get.aro.computer | `PRODUCTS` in `api/get.ts` (tested in `tests/worker/get.test.mjs`)                              |
| Add a Go module at aro.computer   | `MODULES` in `api/go.ts` (tested in `tests/worker/go.test.mjs`)                                 |
| Change blob.aro.computer          | `api/blob.ts` (its addresses and repositories), then the pages in `app/blob/`                   |
| Change the API or email           | `api/`, with its tests in `tests/`                                                              |
| Test a page in a browser          | `tests/browser/`, run by `./x browser` after `./x build`                                        |
| Change how requests reach Next.js | `worker.ts`, then check it with `bun run preview`                                               |

A page's folder holds everything only that page uses. Move something into
`components/` or `utils/` only once a second page needs it. Import from the root
with `@/`, as in `@/components/page`.

Images more than one page uses live in `app/assets/`: the block, wordmark and
lockup in light and dark (`dark.svg` is the black one), the favicons, and the
icons. Icons are components, so they take the text's colour; draw one rather
than typing a character like "→". Product marks
are 16px outlines about 12.5 by 10 units with a 1.5 stroke, so they read as a
set.

### Adding a page

1. Make `app/<name>/page.tsx`. Export its `metadata` (title and description) and
   wrap it in `<Page title="…">`, or `<Page back>` for a back link and no
   heading.
2. Style it in a CSS module beside it, built from the tokens.
3. If it's public, add its path and name to `PAGES` in `utils/site.ts`. That
   puts it in the sitemap and lets back links name it.

A paper is a page too: `app/papers/<slug>/page.tsx`, wrapped in `Paper`, with
its entry in `utils/papers.tsx` so the homepage and `/papers` list it.

## Commands

```sh
bun run dev        # the site with live reload; use it for design work
bun run preview    # build, then run the real Worker (site and API) locally
./x check          # everything CI runs; do this before you call anything done
./x help           # the individual stages, when you only need one
```

## Skills

Skills live in `.agents/skills/`, one `SKILL.md` each, with any scripts beside it. Codex, OpenCode, Pi and Cursor read that folder. Claude Code reads only `.claude/skills`, which this repository does not keep. `CLAUDE.md` links to this file.

Project skills:

| Skill                                      | Mode     | Use                                                          |
| ------------------------------------------ | -------- | ------------------------------------------------------------ |
| [check](.agents/skills/check/SKILL.md)     | Explicit | Run the checks and fix what they find                        |
| [review](.agents/skills/review/SKILL.md)   | Explicit | Review the current change before a pull request              |
| [learn](.agents/skills/learn/SKILL.md)     | Explicit | Move non-obvious session findings into `AGENTS.md`           |
| [develop](.agents/skills/develop/SKILL.md) | Model    | Run, debug or change the site, API, Worker, email or scripts |
| [design](.agents/skills/design/SKILL.md)   | Model    | Change how the site looks, moves or lays out                 |
| [tests](.agents/skills/tests/SKILL.md)     | Model    | Write and fix API, Worker, browser, sync and CI tests        |

Run explicit-only skills by name: `$name` in Codex, `@name` in OpenCode, `/skill:name` in Pi. Model skills are offered when the description matches.

Shared skills are copies pinned in `.agents/skills.json`: `writing`, `decomment`, `isometric` and `unslop` come from [arocomputer/plugins](https://github.com/arocomputer/plugins). `unslop` is based on pstack's unslop by Lauren Tan, under the MIT License. Don't edit shared copies here. Change a skill in its source; the weekly `skills` workflow opens a pull request with the new version, and CI fails when a copy differs from its pin.

### Decomment

What the `decomment` skill needs to know about this repository.

- **What we can't change:** Next.js 16, OpenNext, the Cloudflare Workers
  runtime and Wrangler, browsers and their CSS, email clients, GitHub Actions,
  and any outside service the API calls.
- **Checks:** `./x check`.
- **Contracts:** the API's behavior, the privacy policy's wording and the
  consent flows. A test in `tests/` is usually the right enforcement for them.

### Isometric

What the `isometric` skill needs to know about this repository.

- **Finished drawings to match:** `app/ask/components/server.tsx` and
  `app/diffuse/components/optics.tsx`.
- **`STYLE`:** this repository writes its own in `components/still.module.css`,
  with its dark mode. Keep the class names, and change the two together when
  a role changes.
- **The kernel:** import it from `@/.agents/skills/isometric/scripts/isometric`.
  Its tests run with `./x test`.

## How we work

- **Keep it simple.** Fewer moving parts wins. Add a dependency only when it
  brings something real, and no abstraction until a second use needs it.
- **Look at it.** For anything visual, open the page in a browser, light and dark,
  desktop and phone, and judge it by eye. Type-checking isn't looking.
- **Say real things.** UI copy should be specific. No filler, no lorem ipsum, and
  no placeholder that pretends to be real.
- **Preserve what you weren't asked to touch**, including unpublished drafts.
- **Don't change the contracts.** Keep the API's behaviour, legal wording (the
  privacy policy's), and consent flows exactly as they are unless the task is to
  change them. When the policy changes, change its date too. The operator is
  Fischer Hunt, doing business as Aro Computer Co.: keep legal names and postal
  details accurate, and add no corporate suffix on a guess.

### Design

Design is most of what this site is, so hold every change to it. The values
(type, greys, colours, curves) are tokens in `app/globals.css`; this is how to
use them well.

- **Quiet and clean.** One column, lots of space, almost no chrome. Nothing
  shouts. When something isn't earning its place, take it out rather than
  styling it: fewer, better parts beat more.
- **One of each.** Reuse what's already here before making a variant: the
  lockup (`components/lockup.tsx`), the copy button and its checkmark, the
  search pill that grows into its dialog (`components/search.ts`), the back
  link, the icon swap. A second look for the same job reads as a mistake.
- **Draw our own.** Icons are components drawn on the shared grid (see
  [Where things go](#where-things-go)), never a borrowed set or a typed
  character. Icons that sit together match in size and weight.
- **Line it up.** Centre things optically, not just by the box: an icon on its
  text, a line under its arrow, a button in its corner. A pixel off is a bug;
  check it in a screenshot.
- **Everything moves, smoothly and as one.** A change of state animates on the
  site's curves (`--quick`, `--glide`); nothing snaps or jumps. A page or file
  settles in as a whole, not line by line. When one icon turns into another
  (play and pause, copy and its checkmark), the old one recedes as the new one
  pops in with `components/swap.module.css`; never swap them bare. Every
  animation has a still version under `prefers-reduced-motion`.
- **Controls stay put.** Buttons don't drift with the content around them,
  zoomed or not. On touch every target is at least 44px.
- **Behave like the platform.** A back link steps back through history, so
  forward still works. Animations answer to the keys a video player does
  (Space, F, Escape). Shortcuts and mouse clicks leave no focus ring; the
  keyboard still gets one. A scroll or a swipe never sets anything off.
- **Phones are first-class.** What's in reach on a laptop stays in reach on a
  phone: the docs keep their way around in a bar that sticks, with contents
  in a sheet from the bottom. Nothing scrolls sideways. Check light and dark,
  desktop and phone, by eye.
- **Real and fast.** Show real things: text from its source (a repository's
  description from GitHub), never a placeholder. Do no work no one can see:
  animations pause off screen and in hidden tabs, and pages stay small.

## Naming

Name files and folders with one lowercase word for what they are (`site.ts`,
`back.tsx`, `server.tsx`, `page.module.css`). Name a drawing for what it draws,
not the idea it stands for. Only when no single word says it, use camelCase
(`copyable.tsx` is one word; `app/_notFound/` keeps the name Next.js gives the page it serves). That goes for
components too; only the component itself is PascalCase (`components/page.tsx`
exports `Page`). Keep the filenames Next.js and other tools require
(`layout.tsx`, `not-found.tsx`, `wrangler.jsonc`, `open-next.config.ts`,
Python's `test_*.py`). Writing slugs may use hyphens: they are URLs.

Inside `app/`, Next.js reads some lowercase names as routes, so never give a
component file one of its reserved names (`page`, `layout`, `loading`, `error`,
`not-found`, `template`, `default`, `route`). `components/page.tsx` is safe only
because it sits outside `app/`.

## Comments and docs

- Give modules, components, and functions a short note on what they're for and
  how to use them. Don't narrate line by line, and don't restate obvious code.
- Write down the why when it isn't obvious. That's where the comments that save
  people live.
- When you change behaviour, update every comment and doc it touches in the same
  change. A stale comment is worse than none.
- Each fact has one home: beside the code it describes, or here when it spans
  the repository. Link to it from everywhere else.
- Write docs for someone trying to get something done: steps where order
  matters, reasons where a choice looks odd, plain prose otherwise.

## Tests

- Run `./x check`, or the stages that fit your change. Report what you actually
  ran and what you couldn't check. Don't say it works if you didn't see it work.
- Add focused tests for behaviour worth protecting: one behaviour per test. Don't
  test wording, the framework, or features that are gone.
- Never weaken an assertion to make a failure go away. Fix the cause.

## Things that will bite you

These all cost someone real time. Read them before you touch the build or the
Worker.

- **The build can loop forever.** OpenNext builds Next.js by running
  `bun run build`, and our `build` script runs OpenNext. `open-next.config.ts`
  sets `buildCommand` to `bunx next build` to break that loop. Leave it. Without
  it, the build recurses until the machine runs out of memory.
- **A POST must never touch the static files.** `worker.ts` only checks static
  assets for GET and HEAD. Checking a POST there uses up its body, and Next.js
  then crashes. That's how the unsubscribe form broke once.
- **Everything reaches the Worker first** (`run_worker_first` in
  `wrangler.jsonc`), so the API host can never serve a site file. OpenNext needs
  the asset settings that sit beside it; don't change them.
- **`wrangler dev` replaces the Host header**, so every request looks like the
  website. To act as the API host, build once, then run a second copy with
  `bunx wrangler dev --port 8788 --local-upstream api.localhost`.
- **`bun run dev` isn't production.** It skips the Worker entirely. Anything
  touching routing, headers, forms, or `worker.ts` needs `bun run preview`.
- **Opening the unsubscribe page must never unsubscribe anyone.** Email scanners
  open links. Only the form's POST changes consent.
- **Next.js 16 isn't the Next.js you remember.** APIs and conventions have
  changed. When in doubt, read the docs that ship with the installed version in
  `node_modules/next/dist/docs/` rather than going from memory.
- **Next.js wants to write into this file.** `next dev` appends its own agent
  rules to `AGENTS.md` unless `next.config.ts` sets `agentRules: false` and
  `experimental.agentUpgrade: false`. Keep both off.
- **Keep `allowJs` off** in `tsconfig.json`. Next.js may suggest turning it on;
  that would type-check the generated `.open-next` output.

## Git and shipping

- Before the first push, give the branch a `<type>/<slug>` name: a conventional
  type and two or three plain words, such as `feat/product-catalog`. Never push
  `main`, a bare SHA, or a generated name like `claude/…` or `worktree-…`.
- Commit or push only when asked. Open a pull request only when asked.
- Never merge, and never send email or run a campaign, without the owner's
  go-ahead.
- **Never deploy to Cloudflare yourself.** No `wrangler deploy` and no publishing
  shortcuts. Shipping happens in GitHub Actions after an authorized merge to
  `main`; `.github/workflows/deploy.yml` says how to check a deploy and how to
  undo one.
- For CI or infrastructure work, keep the
  [required checks and trusted-code boundaries](SECURITY.md#how-the-repository-protects-itself)
  intact, and run `./x workflows` and `./x infra`.

## Never

- Never commit, print, or screenshot a secret. Secrets go on the Worker with
  `wrangler secret put` and nowhere else.
- Never send people's details (names, emails, the project) to outside services
  unless you've been told to.
