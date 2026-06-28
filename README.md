# intuitum.xyz

Marketing site for Intuitum — [Next.js](https://nextjs.org) 16 (App Router) + Tailwind CSS v4, deployed on Vercel.

## Quick start

```bash
npm install
npm run dev     # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## Contributing

Agents and humans both follow the same branch/deploy flow — branch off `preview`,
PR into `preview`, self-merge when the `Vercel` check is green, then promote
`preview` → `main` to ship to Production.

**See [WORKFLOW.md](./WORKFLOW.md) for the full process and the rules to follow.**
