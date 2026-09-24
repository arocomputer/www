# Architecture

`src/pages/aro/` contains Aro's public pages. `src/sites/aro/` owns its layout,
components, styles, and writing content. `src/worker.ts` maps public paths
to the internal `/aro` prefix and applies security headers and redirects.
Unknown pages use Aro's own 404 page.

The ulo product site moved to `arocomputer/ulo`, under `crates/www/`. This
Worker redirects the former product domain and `/e` bookmarks to `ulo.sh`,
preserving path and query. Keep its old-domain route until those redirects
are deliberately moved elsewhere.

Shared contact and email modules remain under `src/shared/`. The ulo Worker
uses a service binding to this Worker for contact, timing tokens, and
unsubscribe requests. This preserves signing keys, subscriber records,
consent handling, and the Durable Object rate limiter.

`src/shared/operator.ts` names the legal operator. `src/sites/aro/content/posts.ts`
supplies writings and publication metadata. Update the sitemap and public
`llms.txt` when changing public writing routes.
