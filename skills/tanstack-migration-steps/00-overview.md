# 00 — Overview: Next.js 15 → TanStack Start

Work through the steps **in order**. After each step the app should start
(`npm run dev`) even if some pages are still broken. Commit after each step.

| Step | File | What changes |
|---|---|---|
| 01 | [01-install-and-vite-config.md](01-install-and-vite-config.md) | Packages, `vite.config.ts`, `tsconfig.json`, scripts |
| 02 | [02-router-and-root-route.md](02-router-and-root-route.md) | `src/router.tsx`, `__root.tsx` (old `app/layout.tsx`), CSS, fonts, metadata |
| 03 | [03-pages-to-file-routes.md](03-pages-to-file-routes.md) | `app/(root)`, `app/(auth)` → `src/routes/_main`, `src/routes/_auth` |
| 04 | [04-link-image-navigation.md](04-link-image-navigation.md) | `next/link`, `next/image`, `next/navigation`, `next/dynamic` |
| 05 | [05-api-routes-to-server-routes.md](05-api-routes-to-server-routes.md) | `app/api/**/route.ts` → server routes, remove `NextResponse` |
| 06 | [06-server-actions-to-server-functions.md](06-server-actions-to-server-functions.md) | `"use server"` actions → `createServerFn` |
| 07 | [07-auth.md](07-auth.md) | `next-auth` → Auth.js core (`@auth/core`) |
| 08 | [08-protect-routes.md](08-protect-routes.md) | `middleware.ts` → `beforeLoad` guards |
| 09 | [09-env-vars.md](09-env-vars.md) | `NEXT_PUBLIC_*` → `VITE_*`, `.env` |
| 10 | [10-cleanup-and-verify.md](10-cleanup-and-verify.md) | Remove Next, final checklist |

## What stays the same
- `components/`, `database/`, `lib/`, `constansts/`, `types/`, `public/` — same folders, same `@/` alias.
- Tailwind v4, shadcn/ui, react-hook-form, zod, mongoose, sonner, next-themes
  (next-themes does **not** need Next.js — it is plain React).

## What changes (concept map)
| Next.js | TanStack Start |
|---|---|
| `app/**/page.tsx` | `src/routes/**.tsx` with `createFileRoute` |
| `layout.tsx` | layout route rendering `<Outlet />` |
| `(group)` folder | pathless layout: `_name.tsx` + `_name/` folder |
| `[id]` | `$id` |
| `[...nextauth]` | `$` (splat) |
| `app/api/**/route.ts` | server route: `server: { handlers: { GET, POST } }` |
| `"use server"` function | `createServerFn().handler(...)` |
| `middleware.ts` | `beforeLoad` on routes, or `createMiddleware` |
| `export const metadata` | `head: () => ({ meta, links })` |
| `next/font` | Fontsource packages (see lesson `tanstack-start-migration/03`) |
| async Server Component (`await auth()` in a page) | `loader` / `beforeLoad` calling a server function |
| `"use client"` | not needed — delete it (harmless if left) |

## Branch strategy
There is already a first attempt on `origin/migrate-to-tanstack-start`
(Vite+, pnpm, routes moved to `src/routes/root/...`). Either continue there and
use these steps to finish it, or start fresh:

```bash
git switch main
git switch -c migrate-to-tanstack-start-v2
```

The steps below use **npm + plain Vite**. If you keep Vite+, wrap the config in
`defineConfig` from `vite-plus` as shown in lesson `tanstack-start-migration/01`.

## Docs
- Official Next.js migration guide: https://tanstack.com/start/latest/docs/framework/react/migrate-from-next-js
- TanStack Start overview: https://tanstack.com/start/latest/docs/framework/react/overview
