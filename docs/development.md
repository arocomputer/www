# Development

Use Node.js 22 or newer and `npm ci`. `npm run dev` serves Aro at
<http://localhost:4321>. `npm run preview` builds and serves the Worker at
<http://localhost:8787>. Run `npm run test:routes` in another terminal to
check public pages, old-product redirects, canonical links, and assets.

Before deployment, run:

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

## Browser review

Inspect desktop and 390px layouts, keyboard focus, the mark, navigation,
writings, product links, legal pages, and a missing URL. Check that the last
footer link remains reachable at short viewport heights.

Do not send real email during review. Mock shared contact responses and
retain unsubscribe confirmation, signed success receipts, and unchecked
subscription consent. The ulo product UI and its recording now live in
`arocomputer/ulo/services/www` and are checked there. Its Contact page now uses
a direct email link; existing unsubscribe links still resolve here.

`dist/`, `.astro/`, and `.wrangler/` are ignored build output. Generated Aro
icons and social cards remain committed. Use `npm run social` after changing
the share card.
