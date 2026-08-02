# Development

Local setup and commands for this Next.js 16 (App Router) + Tailwind CSS v4 site.

## Prerequisites

- Node.js (v24 recommended; see `node -v`)
- npm (uses `package-lock.json`)

## Install

```bash
npm install
```

## Develop

```bash
npm run dev
```

Runs `next dev`. Starts the local dev server at http://localhost:3000.

## Lint

```bash
npm run lint
```

Runs `eslint`.

## Type-check

There is no dedicated `typecheck` script. Run the TypeScript compiler directly:

```bash
npx tsc --noEmit
```

## Build

```bash
npm run build
```

Runs `next build`, producing a production build.

## Start (production server)

```bash
npm run start
```

Runs `next start` against the output of `npm run build`.

## Reference

See `package.json` for the authoritative list of scripts. See
[WORKFLOW.md](../WORKFLOW.md) for the branch/PR/deploy process.
