# Architecture

`src/pages/aro/` contains Aro's public pages. `src/sites/aro/` owns its layout,
components, styles, and writing content. `src/worker.ts` maps public paths
to the internal `/aro` prefix and applies security headers and redirects.
Unknown pages use Aro's own 404 page.

The ulo product site moved to `arocomputer/ulo`, under `services/www/`. This
Worker redirects the former product domain and `/e` bookmarks to `ulo.sh`,
preserving path and query. Keep its old-domain route until those redirects
are deliberately moved elsewhere.

Contact and email modules remain under `src/shared/`, preserving existing
signing keys and subscriber records. The standalone ulo website uses a direct
email link. It redirects old unsubscribe URLs here so existing emails remain
valid; it does not call this Worker through a service binding.

`src/shared/operator.ts` names the legal operator. `src/sites/aro/content/posts.ts`
supplies writings and publication metadata. Update the sitemap and public
`llms.txt` when changing public writing routes.
