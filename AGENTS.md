<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Repo notes

## Commands

- No test runner or CI exists; verify changes with `npm run typecheck && npm run lint`. Scripts are `dev`, `build`, `start`, `lint` (`eslint`), `typecheck` (`tsc --noEmit`), and `format` (`prettier --write "**/*.{ts,tsx}"`).
- Prettier: no semicolons, double quotes, 2 spaces, 80 cols, LF, with `prettier-plugin-tailwindcss` sorting classes in `cn`/`cva`. `format` only covers `.ts`/`.tsx`, not Markdown or CSS.
- Most existing source is not Prettier-clean (`npx prettier --check` currently flags 11 files), so run `npx prettier --write <changed files>`; `npm run format` rewrites the whole repo and produces a huge unrelated diff.

## Layout and conventions

- Single Next.js App Router app at the repo root (no `src/`); `@/*` resolves from the repo root. `README.md` is the stock Next template, not a source of truth.
- Stack: Next 16.4.6 / React 19.3.1, strict TS, Tailwind v4 via `@tailwindcss/postcss` (no `tailwind.config`). UI is shadcn `base-nova` built on Base UI (`@base-ui/react`), not Radix; add primitives with `npx shadcn@latest add <name>`.
- `cn` comes from the standalone `cn` npm package (Tailwind class merge), not `clsx` + `tailwind-merge`; `lib/utils.ts` just re-exports it. Import it as `import { cn } from "cn"` (as existing UI files do) or via `@/lib/utils`.
- `app/layout.tsx` renders `Navbar` and `Footer` globally, with a client `ThemeProvider` (`next-themes`, class strategy) wrapping only page content; `(auth)`/`(dashboard)` pages inherit that chrome. Pressing bare `d` outside form fields toggles light/dark.
- Route groups: `app/(auth)/signin` and `signup` serve `/signin` and `/signup`; `app/(dashboard)/` holds `/profile`, `/customer/{dashboard,orders}`, `/vendor/{dashboard,menu}`, and `/admin/dashboard`. `/` is the marketing homepage and `/menu` is the public menu with category filtering (both server components backed by MongoDB).
- File naming is inconsistent (`components/shared/navbar.tsx` vs `Footer.tsx`); follow the neighboring file instead of renaming opportunistically.

## Menu data

- Menu records live in the `menuItems` collection (db `pizzahubdb`); public queries filter on `{ isApproved: true, isActive: true }`.
- Split matters: `lib/menu.ts` is client-safe metadata/types/price formatting; `lib/menu-queries.ts` holds MongoDB reads. Importing the latter into a client component pulls `mongodb` into the bundle.
- Seed/reseed with `npm run seed:menu` (idempotent, upserts 14 items). `GET /api/menu` supports `category`, `featured`, and `limit` query params.
- Homepage data is statically generated with `revalidate = 60`; `/menu` and `/api/menu` are dynamic.
- Food photos are local files under `public/images/` (no remote image hosts configured), and `framer-motion` powers the shared motion helpers in `components/shared/motion.tsx`.

## Backend API (separate Express service)

- The backend is a standalone **Express + MongoDB** service that loads config with **dotenv** at startup. It is not part of this repo — this repo is the Next.js frontend, so there is no `server/` folder or Express dependency here.
- The backend reads its own `.env` (via `dotenv`) and must define `MONGODB_URI`, `PORT`, and a CORS origin that allows the frontend dev URL. `.env*` is gitignored and holds real secrets — never print or commit it. Do not add backend secrets to the frontend's `.env`.
- Call the backend over HTTP; never import its modules or share its Mongo client. Reference its base URL from env (a `NEXT_PUBLIC_*` var if the browser calls it directly, otherwise a server-only var) in a single helper rather than scattering URLs through components.
- Keep request/response bodies aligned with the frontend types in `lib/menu.ts` (`MenuItem`, `MENU_CATEGORIES`, prices as numbers, categories as slugs). When you change a shape, update both sides.
- Current frontend data access still reads MongoDB directly (`lib/db.ts`, `lib/menu-queries.ts`, `app/api/menu/route.ts`). When a page is switched to the Express API, delete the now-unused direct query for that path and keep the existing loading/error/empty handling.
- Auth is still handled inside Next by Better Auth (`lib/auth.ts`, `/api/auth/[...all]`). If sessions ever move to the Express service, define the cookie/token contract first and update `lib/auth-client.ts` plus the Navbar's `useSession()` usage.
- Document each consumed endpoint below as it is added (method, path, query params, response shape), so this file stays the source of truth:
  - `GET /api/menu` — menu items; query params `category`, `featured`, `limit` (mirrors the current Next route).

## Auth and local setup

- Better Auth split: server `lib/auth.ts` (Mongo adapter, database `pizzahubdb`), catch-all handler `app/api/auth/[...all]/route.ts`, browser client `lib/auth-client.ts` with `inferAdditionalFields<typeof auth>()`.
- Keep `import type { auth } from "./auth"` type-only in `lib/auth-client.ts`; importing it as a value pulls `mongodb` into the client bundle.
- `role` is an additional user field declared as a plain string with `input: true` and `defaultValue: "customer"`; signup sends `"customer"` or `"vendor"`. There is no server-side validator, so treat it as untrusted. Setting `input: false` silently discards the submitted role.
- Signin/signup call `authClient.signIn.email` / `authClient.signUp.email`; the Google button on `/signin` is still a placeholder (signup has none).
- Session state is client-only (`authClient.useSession()` in Navbar); there is no middleware/proxy or server-side route guard, so new protected routes must add their own check.
- Server auth needs MongoDB running plus `MONGODB_URI`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL`; the Google provider needs `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`. `.env*` is gitignored, there is no `.env.example`, and the local `.env` holds real secrets — never print or commit it.
- `lib/auth-client.ts` reads `process.env.BETTER_AUTH_URL` in client code, but non-`NEXT_PUBLIC_` vars are unavailable in the browser, so it resolves to `undefined` and relies on same-origin. Expose a `NEXT_PUBLIC_*` variable if a cross-origin base is ever needed.
