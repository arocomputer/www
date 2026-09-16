# Architecture

One Next.js application serves two independent websites and a shared set of
server endpoints. Route groups name the owning site without changing its URLs.

```text
src/
  app/
    (intuitum)/                intuitum.sh
      _components/            lab layout, navigation, branding, and prose styles
      writings/               index, article data, and [slug] route
      ...                     lab pages and policies
    (products)/
      e/                      e.intuitum.sh; /e on previews
        _components/          frame, logo, menu, installer, and interactions
        _demo/                native video player and controls
        docs/                 imported guides, sidebar, mobile menu, search, and code blocks
        changelog/            published release history
        legal/                product policies and directory
        contact/              product contact form
        site.css              product layout and visual tokens
    api/                      contact, form-token, and unsubscribe endpoints
  lib/
    contact/                  shared note validation, timing tokens, rate limits
    e/                        release data and renamed-guide aliases
    email/                    subscribers, marketing mail, campaigns, unsubscribe
    operator.ts               legal operator name
  proxy.ts                    product host routing
scripts/
  e/
    docs/                     guide import and search indexing
    recording/                provider-backed PTY capture and cell export
    video/                    source frames, renderer, and MP4 export
  icons/                      Intuitum favicon generator and iOS source
  check-env.mjs               build configuration report, without secret values
tests/
  contact/                    shared contact behavior
  e/                          playback, recording, and host routing
  email/                      campaign preview and message preparation
public/
  e/                          favicon, demo video, poster, and Pagefind assets
  ...                         Intuitum artwork and public route indexes
docs/                         contributor guides
```

## Site ownership

Intuitum components stay in `(intuitum)/_components`; product components stay
in `(products)/e/_components`. Components do not cross site boundaries.
The email and contact modules serve both sites and do not import their UI.
`operator.ts` supplies the legal name used by both sites.

The two sites have separate root layouts and stylesheets. Intuitum's homepage
uses a black canvas, the canonical lockup in `#DEE6D1`, and Space Grotesk text.
It appears immediately without an entrance animation. The product credit stays
fixed and uses difference blending where it crosses the artwork. The lockup
scrolls away. GitHub, Writings, and Contact form a centered vertical stack between
the lockup and the bottom-centered Manifesto link. The team manifesto follows
the hero. The Manifesto link scrolls to that section
and leaves the screen with the hero. Hover underlines draw from left to right; reduced motion
removes the transition. The cursor stays the native arrow. A fixed Legal link
sits at the top left.

The writings index and essays use the same black and pale green palette with
Space Grotesk in a centered reading column, with the corner navigation fixed and
using difference blending, matching the homepage. Published content lives in
`writings/posts.ts`; the retired essay redirects to the index. The legal
directory, individual policies, product listings, robots transcript, unsubscribe
states, and missing pages all share this reading layout.
`PageFrame` supplies a static main landmark for policies and utility pages.
The root layout owns Space Grotesk, dark browser chrome, and the skip link;
there is no separate legacy header, footer, or page entrance animation.

e uses JetBrains Mono and a centered page frame. It follows the system
light/dark preference automatically. Semantic custom properties at the top of
`site.css` define its colors with `rgb()` and `light-dark()`, while page styles
refer only to those properties. The main background is `rgb(247 247 244)` /
`rgb(16 15 12)`. Docs override the surface tokens with `rgb(253 253 252)` /
`rgb(21 20 16)` for a distinct reading canvas. Secondary text and rules derive
from the shared foreground with `color-mix()`. The terminal stays pure black,
and the pale green accent marks text selection and input focus outside the
contact form.

Use private folders for code that is part of a feature but not a route.
Per-site UI belongs in that site's `_components`, and the native video player
belongs in `_demo`. The video renderer lives in
`scripts/e/video` and the PTY capture and cell export in `scripts/e/recording`;
only the MP4 and poster are served to visitors.
The public docs folder contains both pages and their shared reading components.
The generated documentation index supplies the topic order for the desktop
sidebar, mobile menu, empty search results, sitemap, and `llms.txt`. It also
routes e's `start/getting-started.md` to `/e/docs`, so the docs root is the
repository's guide rather than a page written here.

## Hosts and URLs

`src/proxy.ts` rewrites `e.intuitum.sh` and `e.localhost` into the `/e` route tree.
On those hosts, any `/e` or `/e/...` path redirects to the same path without the
prefix, preserving query parameters, so visitors reach `e.intuitum.sh/docs` and
`e.intuitum.sh/contact` rather than `/e/docs` or `/e/contact`. The rewrite
handles the reverse: `/docs` becomes `/e/docs` internally.

On Intuitum and preview hosts, `/e` remains the product homepage and its `/e/...`
links work without a redirect, which is why the product components keep the
prefix in their hrefs. `/api/contact` and `/api/form-token` use the shared
protected handlers. Other unknown product paths use e's catch-all 404 instead of
exposing a lab page.

Public assets retain their URLs. `public/e/pagefind/` is generated by
`scripts/e/docs/index-docs.mjs`, which indexes compiled articles after a build.
Moving a route group or source component does not require moving a public asset.

The lab's sitemap and `public/llms.txt` describe its public routes. e owns its
sitemap, robots, llms.txt, and social image under its route tree. Its
theme-adaptive favicon stays at the stable `public/e/icon.svg`: Next.js pins
`favicon.ico` to the app root, so the proxy rewrites `/favicon.ico` to that path
on e's host, and a file-convention `icon` would be served only from a
content-hashed URL the rewrite cannot predict.
Update these indexes when a public route changes. Each robots.txt ends with its
own commented mark: the Intuitum squircle and e's three bars. The artwork does
not change crawler directives.

## Naming and changes

Use lowercase kebab-case for TypeScript, CSS, and ordinary files. Python modules
use snake_case. Keep Next.js names such as `page.tsx`, `layout.tsx`, and `route.ts`.
Use PascalCase for components and name modules after what they own.

Keep implementation contracts beside the code. Contributor procedures belong in
these guides. Avoid configuration switches for retired features and wrappers
that only rename an existing operation. Add a shared module when there is an
actual shared consumer.

Public URLs, API payloads, legal text, and contact protections are behavior.
A file move must preserve them. Follow the [development checks](development.md)
after structural changes.

`/install.sh` on the e domain serves the installer from the e repository, cached
for five minutes. Upstream errors return 502 so `curl -f` fails before the shell
runs anything. The website does not maintain a separate installer copy.
