# Repository structure

One Next.js application serves the lab and its product subdomains. Each site owns
its layout and styling; contact delivery and validation are shared.

```text
src/
  app/
    (lab)/                    intuitum.sh pages and root layout
    (sub)/
      e/                      e.intuitum.sh; /e on previews
        _data/                recorded terminal cells, not public routes
        docs/                 product documentation and search UI
        legal/                product policies and reporting
        contact/              product contact form
    api/                      shared contact and unsubscribe endpoints
  components/                 lab components used across its pages
  lib/                        validation, delivery, consent, and site data
  drafts/                     unpublished pages, excluded from builds
  proxy.ts                    host routing
public/
  e/                          e icons and generated search files
scripts/
  sub/e/               docs indexing and terminal capture tools
docs/                         development, architecture, and design guidance
```

## Site boundaries

`(lab)` and `(sub)` are Next.js route groups. Their names do not appear in
URLs. The `e` directory remains a real route segment so the product can be
reviewed at `/e` without a custom host. `src/proxy.ts` maps requests on
`e.intuitum.sh` and `e.localhost` into that route tree.

The proxy leaves Next.js assets and the two contact endpoints alone. Product
privacy, terms, contact, and vulnerability reporting stay within e. Unknown
product paths use e's catch-all rather than exposing a lab page.

Public assets retain `/e/` URLs. Pagefind writes ignored output to
`public/e/pagefind`; the build indexer reads compiled routes, not source folder
names. Do not move these URLs just to mirror a route group's name.

For another product subdomain, add its route tree under `(sub)`, its own
root layout, and an explicit host mapping in the proxy. Add product assets and
scripts only when needed. There is no shared product theme or subdomain framework.

## Naming and ownership

Use lowercase kebab-case for ordinary source files and directories, as in
`fschrhunt/www`. Keep Next.js convention filenames such as `page.tsx`,
`layout.tsx`, and `route.ts`; exported React component names remain PascalCase.
Root instruction and licensing documents keep their conventional names.

Keep route-specific UI and styles beside their route. Reusable lab components
live in `src/components`. Code shared by the contact API and both sites stays in
`src/lib`; product recordings belong in e's private `_data` folder, not that
shared library. Do not move unpublished drafts into active routes.

The active demo is produced by `record-demo.py` and `export-demo.py` under
`scripts/sub/e`. The older static and menu capture tools remain there as
references. Their outputs are separate so a menu capture cannot overwrite the
live streaming demo.

## Checks

Run `npm run lint`, `npm run test:contact`, and `npm run build`. The build runs
TypeScript and regenerates e's five-page search index. Scan changed source and
scripts for secrets. For route moves, check both the `/e` preview paths and
requests with `Host: e.intuitum.sh`, including legal pages and an unknown URL.
