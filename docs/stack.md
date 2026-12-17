# The stack

How aro.computer works end to end, from a request arriving to a page drawing.
Deploying, CI, and email live in [Operations](operations.md). How a particular
page or component behaves lives in the comment at the top of its file.

## A request's path

Everything runs on one Cloudflare Worker, `aro`:

1. **`worker.ts`** receives every request, before any static file
   (`run_worker_first` in `wrangler.jsonc`), so the API host can never hand out
   a site file by accident.
2. **`api/hosts.ts`** looks at the host and decides who answers:
   - **`api.aro.computer`** is the API. It answers a JSON identity at `/`, keeps
     crawlers out with its own `robots.txt`, serves one-click unsubscribe at
     `/unsubscribe` and the [Diffuse hub](operations.md#diffuse-hub) under
     `/diffuse`, and returns a JSON error for everything else.
   - **`get.aro.computer`** is where install commands download from, as in
     `curl -fsSL https://get.aro.computer/ask/install.sh | sh`. It redirects
     each product's installer and release files to its GitHub repository and
     stores nothing; see the path list at the top of `api/get.ts`, and add a
     product to `PRODUCTS` there. A product's repository must be public for
     its links to work.
   - **`www`** redirects to the apex.
   - **Everything else is the website**, including `diffuse.aro.computer`, where
     Diffuse's GitHub App sends people after they install it.
3. **The website** is a Next.js app (App Router) that OpenNext compiles into
   `.open-next/`. Reads (GET and HEAD) try the static files first; everything
   else goes straight to Next.js. Every page is built ahead of time except
   `/unsubscribe`, which reads its signed link on each request.

## Where things live

The layout follows [ray.so](https://github.com/raycast/ray-so): a page keeps its
own pieces with it, and only shared code sits at the root. Import from the root
with `@/`, as in `@/components/page`.

- **`app/<page>/`**: the page, its CSS module, its data (like `sections.ts`),
  and a `components/` folder for anything only it uses. `(home)` is a route
  group: it gives the homepage a folder without adding to its URL.
- **`app/globals.css`**: the tokens (colours, greys, speeds, the underline) and
  the rules for using them. Components style themselves through `var()` and
  never hard-code a colour a token already names.
- **`app/assets/`**: images, icons and brand files more than one page uses: the
  block logo and favicons in `block/`, the icons in `icons/`, the colour palette
  (`colors.css`), and the Inter font with its licence. A file only one page
  uses sits in that page's folder, like the manifesto's `signature.svg`.
- **`components/`**: what every page shares, one component per file with its
  CSS module beside it. `Page` provides the standard column. It shares
  the staggered entrance in `entrance.module.css` with Ask guides, where
  search and the contents stay in place while the article changes.
- **`app/assets/icons/`**: drawn icons, one per file, named for what they show
  (`ask.tsx` exports `Ask`). They are components rather than `.svg` files so
  they take the text's colour. Draw an icon rather than typing a character like
  "→": the font's Latin subset lacks them, so each system would draw its own.
  Product marks are 16px outlines filling about 12.5 by 10 units with a 1.5
  stroke, so they read as one set.
- **`utils/`**: small facts and helpers more than one page needs, like the
  addresses and `PAGES` in `site.ts`, and the list of papers in `papers.tsx`.
- **`api/`**: host routing, the API, the download address, the Diffuse hub,
  and email.
- **`tests/`**: the API, email, drawing and page logic worth pinning, one file
  each; `tests/worker/` holds the Worker routing tests, which CI runs as their
  own stage after the build.
- **`.agents/skills/`**: skills every coding agent can run, such as the
  `isometric` drawing kernel the Ask page's drawings use
  ([AGENTS.md](../AGENTS.md#skills)).

## Running it

```sh
npm run dev        # Next.js alone at localhost:3000, reloading as you edit
npm run preview    # the built Worker, site and API, at localhost:8787
```

`dev` is for design work, but it skips the Worker entirely. Anything touching
routing, headers, a form, or `worker.ts` needs `preview`, the only one running
the real Workers runtime. To act as the API host locally, see
[Local checks](operations.md#local-checks).

## Adding a page

1. Make `app/<name>/page.tsx`. Export its `metadata` (title and description) and
   wrap it in `<Page title="…">`, or `<Page back>` for a back link and no
   heading.
2. Style it in a CSS module beside it, built from the tokens.
3. If it's public, add its path and name to `PAGES` in `utils/site.ts`. That
   puts it in the sitemap and lets back links name it.

A paper is a page too: `app/papers/<slug>/page.tsx`, wrapped in `Paper`, with
its entry in `utils/papers.tsx` so the homepage and `/papers` list it.

## Ask documentation

The public guides live in the Ask repository under `docs/`, and its changelog in
`CHANGELOG.md`. Aro checks in a copy of both, so building the site needs neither
a second checkout nor GitHub access. Edit them in Ask, never here. Keep the
guides' level-one titles and plain level-two section names stable because links
and search results use them.

The Sync Ask workflow (`.github/workflows/ask.yml`) keeps the copy current.
Every hour it runs `scripts/sync.mjs` against Ask's main branch. If anything
changed, it opens or updates one pull request from `chore/sync-ask` and starts CI
on it. Review the guides and changelog there, and merge to publish them. Run it
at once from the Actions tab with "Run workflow". If it fails, Ask's main has a
guide the site doesn't register or lacks one it does.

To publish by hand, or to add a guide:

1. For a new guide, register its filename, URL slug and title in
   `utils/guides.ts` in reading order. This also puts the route in the sitemap.
   The workflow copies only registered guides.
2. From the site root, run `node scripts/sync.mjs /path/to/ask` with the Ask
   checkout you want to publish. It copies the registered articles into
   `app/ask/docs/articles/` and the changelog into
   `app/ask/changelog/changelog.md`. Review those files before publishing,
   including any uncommitted edits in the source checkout.
3. Run `npm run dev` and open `/ask/docs`. The introduction should open.
   Search for a changed heading with Cmd+K or Ctrl+K and follow the result
   to its section. Check the guide links at the bottom and the inline links.
   Return to Ask and verify its back link still leads where you came from.
4. Run `./x build` to verify that the articles and `/ask/docs/search` render
   at build time. Search downloads that static index on first use. Queries
   stay in the browser.

`app/ask/docs/articles.ts` renders trusted Markdown with Marked, maps relative
guide links to the local routes and points source links back to GitHub.

## Ask changelog

`/ask/changelog` shows every section of Ask's `CHANGELOG.md` on one tree,
synced as above. Releases are written there, in the shape the comment at the top
of that file gives: a title line, an optional summary, then `### New` (orange),
`### Improved` (blue) and `### Fixed` (yellow) lists. A non-empty `Unreleased`
section shows first as "Next", in development. `parseChangelog` in
`app/ask/changelog/releases.ts` reads it and throws on anything off that shape,
so a sync that would lose a change fails its checks instead.
