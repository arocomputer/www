# Working on Aro

This repo is aro.computer: a Next.js site and a small API, served together by one
Cloudflare Worker. This file is how to work here well. `CLAUDE.md` is a symlink
to it, so there's one copy.

Read the [README](README.md) first for setup and the layout. Everything else
lives beside the code it describes, in the comment at the top of each file:

- How a request is served: `worker.ts`, then `api/hosts.ts`, which sends each
  host to the API, the download address (`api/get.ts`), or the website.
- Email, campaigns and unsubscribing: `api/email/`. The Diffuse hub:
  `api/diffuse.ts`. Their variables: `.env.example`.
- Deploys, CI and the docs sync: `.github/workflows/`. What protects the
  repository: [SECURITY.md](SECURITY.md#how-the-repository-protects-itself).
- How things look and move: the tokens and their rules in `app/globals.css`.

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
| Draw a page's technical drawing   | `components/still.tsx`, drawn with the `isometric` skill below                                  |
| Add or change a skill             | `.agents/skills/<name>/SKILL.md` ([Skills](#skills))                                            |
| Change routing between hosts      | `api/hosts.ts` (tested in `tests/worker/`)                                                      |
| Add a product to get.aro.computer | `PRODUCTS` in `api/get.ts` (tested in `tests/worker/get.test.mjs`)                              |
| Change the API or email           | `api/`, with its tests in `tests/`                                                              |
| Change how requests reach Next.js | `worker.ts`, then check it with `npm run preview`                                               |

A page's folder holds everything only that page uses. Move something into
`components/` or `utils/` only once a second page needs it. Import from the root
with `@/`, as in `@/components/page`.

Images more than one page uses live in `app/assets/`: the block, wordmark and
lockup in light and dark (`dark.svg` is the black one), the favicons, and the
icons. Icons are components, so they take the text's colour; draw one rather
than typing a character like "→", which the font's subset lacks. Product marks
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
npm run dev        # the site with live reload; use it for design work
npm run preview    # build, then run the real Worker (site and API) locally
./x check          # everything CI runs; do this before you call anything done
./x help           # the individual stages, when you only need one
```

## Skills

Skills every coding agent can run live in `.agents/skills/<name>/`, one
`SKILL.md` each, with any scripts beside it. Codex, OpenCode, Pi and Cursor
read that folder; Claude Code reads only `.claude/skills/`, so that is a
symlink to it. Pi loads project skills once you trust the project.

| Skill       | What it does                                                                |
| ----------- | --------------------------------------------------------------------------- |
| `isometric` | Draws a technical subject as an isometric line drawing, with its own kernel |
| `decomment` | Cuts needless comments from the diff with a fresh reviewer                  |

Both run only when you ask: `/name` in Claude Code, `/skill:name` in Pi,
`$name` in Codex, `@name` in OpenCode. To add one, make its folder with a
`SKILL.md` whose `name` matches the folder. To keep it from running on its own,
set `disable-model-invocation: true` in its frontmatter, and add
`agents/openai.yaml` with `policy: {allow_implicit_invocation: false}` for
Codex. Skills tell agents what to run, so CI lets only trusted maintainers
change them.

## How we work

- **Keep it simple.** Fewer moving parts wins. Add a dependency only when it
  brings something real, and no abstraction until a second use needs it.
- **Look at it.** For anything visual, open the page in a browser, light and dark,
  desktop and phone, and judge it by eye. Type-checking isn't looking.
- **Say real things.** UI copy should be specific. No filler, no lorem ipsum, and
  no placeholder that pretends to be real.
- **Respect motion settings.** Every animation needs a still version under
  `prefers-reduced-motion`.
- **Preserve what you weren't asked to touch**, including unpublished drafts.
- **Don't change the contracts.** Keep the API's behaviour, legal wording (the
  privacy policy's), and consent flows exactly as they are unless the task is to
  change them. When the policy changes, change its date too. The operator is
  Fischer Hunt, doing business as Aro Computer Co.: keep legal names and postal
  details accurate, and add no corporate suffix on a guess.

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
  `npm run build`, and our `build` script runs OpenNext. `open-next.config.ts`
  sets `buildCommand` to `npx next build` to break that loop. Leave it. Without
  it, the build recurses until the machine runs out of memory.
- **A POST must never touch the static files.** `worker.ts` only checks static
  assets for GET and HEAD. Checking a POST there uses up its body, and Next.js
  then crashes. That's how the unsubscribe form broke once.
- **Everything reaches the Worker first** (`run_worker_first` in
  `wrangler.jsonc`), so the API host can never serve a site file. OpenNext needs
  the asset settings that sit beside it; don't change them.
- **`wrangler dev` replaces the Host header**, so every request looks like the
  website. To act as the API host, build once, then run a second copy with
  `npx wrangler dev --port 8788 --local-upstream api.localhost`.
- **`npm run dev` isn't production.** It skips the Worker entirely. Anything
  touching routing, headers, forms, or `worker.ts` needs `npm run preview`.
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
