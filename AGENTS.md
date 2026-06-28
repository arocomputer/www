<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

Single service: a Next.js 16 (App Router) marketing site. There is no backend, database, or test suite. Dependencies are refreshed automatically on startup via `npm install`.

- Run/lint/build commands are documented in `README.md` and `package.json` scripts (`npm run dev`, `npm run lint`, `npm run build`). `npm run lint` runs ESLint with no extra arguments.
- The dev server (`npm run dev`) serves on `http://localhost:3000` and uses Turbopack.
