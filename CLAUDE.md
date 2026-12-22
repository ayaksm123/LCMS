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

The app is still the `create-next-app` starter: one root layout and one page in `app/`. Dependencies for a PostgreSQL data layer are installed (Prisma 7, `@prisma/adapter-pg`, `pg`, `dotenv`, and `tsx` for scripts), but there is no `schema.prisma`, `prisma.config.ts`, client module or migration yet. Update this file once they exist.

## Architecture notes

- **Rendering and caching:** `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Data fetching is dynamic by default; caching is opt-in through `use cache`, and dynamic content streams into a prerendered static shell. Do not export the `runtime` route segment config, which is unsupported in this mode. Before adding data fetching or route config, read these files under `node_modules/next/dist/docs/app/`:
  - `getting-started/caching.md`
  - `guides/migrating-to-cache-components.md` (what replaces the older route segment configs)
- **Tailwind CSS v4:** it runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, so there is intentionally no PostCSS config. There is no `tailwind.config` either; theme tokens live in the `@theme inline` block of `app/globals.css`.
- **ES modules:** `package.json` sets `"type": "module"`, so standalone scripts and `.js` config files must use ESM syntax.
- **Imports:** `@/*` maps to the repository root (there is no `src/` directory).
