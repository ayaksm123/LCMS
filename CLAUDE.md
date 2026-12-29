# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev        # dev server at http://localhost:3000
npm run build      # production build
npm run lint       # ESLint (flat config, eslint.config.mjs)
npx tsc --noEmit   # type check (no npm script for this)
```

No test framework is configured.

## Current state

The app is still the `create-next-app` starter: one root layout and one page in `src/app/`. The PostgreSQL data layer uses Prisma 7:

- `src/prisma/` holds `schema.prisma`, `migrations/` and `seed.ts`.
- `prisma7.config.ts` stays at the repository root and points to those paths.
- The client is generated into `src/app/generated/prisma` (gitignored). Run `npx prisma generate` after a fresh clone or a schema change.

There is no shared Prisma client module yet. Update this file once it exists.

## Architecture notes

- **Rendering and caching:** `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Data fetching is dynamic by default; caching is opt-in through `use cache`, and dynamic content streams into a prerendered static shell. Do not export the `runtime` route segment config, which is unsupported in this mode. Before adding data fetching or route config, read these files under `node_modules/next/dist/docs/app/`:
  - `getting-started/caching.md`
  - `guides/migrating-to-cache-components.md` (what replaces the older route segment configs)
- **Tailwind CSS v4:** it runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, so there is intentionally no PostCSS config. There is no `tailwind.config` either; theme tokens live in the `@theme inline` block of `src/app/globals.css`.
- **ES modules:** `package.json` sets `"type": "module"`, so standalone scripts and `.js` config files must use ESM syntax.
- **Imports:** `@/*` maps to `src/*`.
