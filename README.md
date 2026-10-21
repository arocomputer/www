# Aro website

One Astro site and Cloudflare Worker for [aro.computer](https://aro.computer).
Product subdomains redirect to `/diffuse`, `/e`, and `/wove`.
The same Worker serves the API at `api.aro.computer`; it does not serve website
pages or assets on that host.

## Develop

Use Node.js 22+, npm, and Python 3. Builds need no email credentials.

```sh
./x setup
npm run dev
```

Dev serves <http://localhost:4321>. `npm run preview` builds and serves the actual
Worker at <http://localhost:8787>. Merge reviewed PRs to main and let GitHub Actions
deploy production. Never publish directly from a local machine or agent.

## Find things

```text
src/
  pages/          URL routes, MDX article route, and unsubscribe endpoint
  layouts/        BaseLayout: shared document, metadata, and loading setup
  components/     Header, gallery, product/utility frames, and page content
    diagrams/     Static SVG/HTML article figures
  content/        Product catalog, MDX writings, privacy text, operator identity
  assets/         Current brand, fonts, home artwork, product artwork, favicons
  styles/         Page and shared interaction styles
  server/email/   Campaign preparation and authenticated unsubscribe handling
  lib/            Redirect mappings, responsive image preparation, gallery geometry
  worker.ts       Host/legacy redirects and response headers
public/           Stable public URLs: icons, vectors, social image, crawl policy
scripts/assets/   Asset sources and reproducible generators
scripts/ci/       Trusted check selection, reporting, and verified tool setup
tests/            Behavior, routing, and browser regression checks
docs/             Design, asset maintenance, operations, and privacy ownership
```

Routes mirror their public URLs; there is no internal site prefix or page URL
rewriter. `/aro/*` remains a compatibility redirect. Keep public URLs stable when
moving files. Asset source and generated-file ownership is in [Assets](docs/assets.md).

Writings live in `src/content/writings/*.mdx`. Required frontmatter is `title`,
`description`, `category`, and `published`. The content collection drives article
routes, the index, metadata, sitemap, `/llms.txt`, and `/rss.xml`. Set optional `updated`
frontmatter to the actual date of a substantive revision; keep `published` unchanged.
Static sitemap entries omit modification dates rather than using deployment time. Import static figures directly into MDX.

## Shared UI

`BaseLayout` owns document metadata, browser surfaces, and loading. `ProductFrame`
owns product cover geometry; its cover position and background preserve each
product’s artwork. `EditableNote` owns native editing behavior and shared prose
styles, with product-specific content and code styling left in the page component.
`ProductResources` keeps repository links outside the editing surface.

Reuse these components for the same behavior. Extract another component when
existing pages repeat a meaningful contract; keep unique artwork and editorial
content local. Naming conventions are in [AGENTS.md](AGENTS.md).

## Check changes

```sh
npx prettier --write path/to/changed-file.astro
./x check
npm audit --audit-level=high
```

`./x check` runs formatting, workflow validation, infrastructure tests, lint,
Astro type checks, behavior tests, build, and built-Worker routing tests. `./x help`
lists individual stages. Checks never format source or install dependencies.
Build/sync dependency caches are separate from the live dev server's cache. A small
Astro/Vite compatibility hook normalizes absolute component-script URLs in dev;
it does not route pages or serve public assets.

For rendered UI regressions, install the `agent-browser` CLI and its Chromium
browser separately, start `npm run preview`, then run:

```sh
npm run test:browser
# Optional different preview origin:
BROWSER_TEST_ORIGIN=http://localhost:8791 npm run test:browser
```

The focused browser suite checks refresh readiness, mobile footer fit, menu
collision handling, product-note editing and undo, and gallery VIEW/BACK. It uses a temporary isolated session
and closes it when done. Only sandbox-restricted hosts need
`AGENT_BROWSER_ARGS=--no-sandbox`. Browser checks are separate from `./x check`;
they require the installed browser. Inspect affected pages at desktop, 390px,
and short landscape sizes, with keyboard and reduced motion. Chromium cannot
certify Safari Reader or Safari's browser chrome: verify those on a real device.
Historical screenshots and performance measurements belong in PRs, not source docs.

## Maintenance guides

- [Design](docs/design.md): approved appearance, navigation, loading, accessibility.
- [Assets](docs/assets.md): current masters, licenses, generation and delivery.
- [Operations](docs/operations.md): deployment, checks, email, secrets, recovery.
- [Privacy](docs/privacy.md): policy scope and verification before legal revisions.

Agent instructions live in [AGENTS.md](AGENTS.md). Security reports go through
[SECURITY.md](SECURITY.md). This repository is proprietary; see [LICENSE](LICENSE).
Products have their own licenses. Support: support@aro.computer.

## Machine-readable discovery

`BaseLayout` emits canonical production URLs, page-specific link previews, an RSS
autodiscovery link, and JSON-LD connecting Aro, its website, and published essays.
Pages marked `noindex` omit JSON-LD and stay out of the sitemap. Product pages
remain readable and unindexed under the existing design contract.

`/llms.txt` is built from the current product catalog and MDX writings; edit those
sources rather than maintaining a parallel list. `/rss.xml` publishes writing
summaries with permanent article URLs. `/robots.txt` applies one crawl policy to
search and AI crawlers and points to the canonical sitemap. `/robots` renders the
same policy for people. All product subdomains are redirects, including former e
documentation URLs; e's source documentation belongs in its repository.

Production crawler access also depends on Cloudflare settings outside this
repository. When investigating a crawl failure, inspect Security Events for the
request and check WAF, bot challenges, AI crawler blocking, and managed robots
settings. Verify actual crawler identity rather than trusting its user-agent.
Keep static content and indexing directives readable without JavaScript.

The API preview uses `api.localhost` on the same port as the website. Its root
returns a JSON identity response; `/unsubscribe` serves the authenticated
one-click endpoint. `/robots.txt` excludes the API host from crawling, and
responses carry `X-Robots-Tag: noindex, nofollow`. New email headers use
`https://api.aro.computer/unsubscribe`; previously issued `/api/unsubscribe`
links remain direct compatibility endpoints so mail providers can POST without
following redirects. Human confirmation remains at `aro.computer/unsubscribe`.

## Languages

The company homepage is available in English, Spanish, French, Japanese, and
Arabic at `/`, `/es`, `/fr`, `/ja`, and `/ar`. `src/content/languages.ts` owns the
copy, navigation labels, and published locale list. Keep all five introductions
in sync when changing the company story. Translations should receive native-speaker
editorial review; there is no runtime translation service.

The Worker detects the browser's `Accept-Language` preferences on GET/HEAD `/`.
It honors priority weights and regional variants, then temporarily redirects to
the best supported homepage. Missing, invalid, or unsupported preferences fall
back to English. Direct language URLs are never redirected by detection;
`/?lang=en` explicitly opens English. Detection responses use `Vary: Accept-Language`
and `Cache-Control: private, no-store` to prevent cached choices crossing visitors.
There is no picker, IP lookup, cookie, or client-side translation/detection script.
Product pages, essays, and legal text remain English and links from translated
homepages say so. Only actual homepage translations share reciprocal hreflang
annotations, self-canonicals, and sitemap alternatives; `/` is x-default.
The existing robots policy allows every locale and discovers them through the
sitemap. Do not add invented language directives or duplicate allow rules.

The layout sets document language, direction, and metadata from the locale.
Helvetica remains the Latin face, with system Japanese and Arabic font stacks.
Script-specific spacing and wrapping preserve shaping and readable marks.
