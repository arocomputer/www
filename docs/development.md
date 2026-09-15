# Development

## Requirements

- Node.js 22, matching GitHub Actions
- npm and the committed `package-lock.json`

The site needs no environment variables for local development or static checks.

## Install and run

```bash
npm install
npm run dev
```

The development server runs at <http://localhost:3000> and reloads changes.

## Checks

| Check | Command |
| --- | --- |
| Lint | `npm run lint` |
| TypeScript | `npx tsc --noEmit` |
| Contact validation and subjects | `npm run test:contact` |
| Production build | `npm run build` |
| Production server | `npm run start` |

Run `npm run build` before `npm run start`. Contact tests use Node 22's built-in
test runner and TypeScript stripping, with no test framework dependency. There
is no `typecheck` script.

GitHub Actions installs dependencies with `npm ci`. Use that command when you need
to verify the lockfile from a clean dependency tree.

## Expected local behavior

`npm run build` reports missing `RESEND_*` and `MARKETING_*` variables as warnings.
Those warnings are expected locally and do not fail the build.

Without `RESEND_API_KEY` and `CONTACT_FROM`, the contact endpoint returns its
designed 503 response. To test successful delivery without emailing a real inbox,
use a Resend sending key for the verified `intuitum.sh` domain with:

```bash
CONTACT_FROM="Intuitum <noreply@intuitum.sh>"
CONTACT_TO="delivered@resend.dev"
```

## Troubleshooting

Stale `.next/types` files can refer to deleted routes. If TypeScript reports a
missing route module under `.next/types`, remove `.next` and run the check again:

```bash
rm -rf .next
npx tsc --noEmit
```
