# 11 — Learn each pattern once, delegate the repetition

Status on `origin/migrate-to-tanstack-start` (2026-12-13):
- Done: `__root.tsx` (head, CSS `?url`, `HeadContent`, `Scripts`) and the home page
  as a file route (`src/routes/(root)/index.tsx` → `/`).
- Still Next-shaped: both layouts, 8 pages, ~20 components using `next/link`,
  `next/image`, `next/navigation`; 10 API routes; server actions; auth.

The rule: **you write the first instance of each pattern by hand; Claude does
the copies.** Each row below is one pattern — one exercise for you, then a
"do the rest" request.

| # | Pattern (learn it) | Your one exercise | Repetition left for Claude |
|---|---|---|---|
| 1 | Page route: `createFileRoute(...)({ component })` | ✅ done — home page | 6 `(root)` pages + `sign-in`, `sign-up` |
| 2 | Layout route: `<Outlet />` instead of `children` | `src/routes/_main.tsx` (old `(root)/layout.tsx`) | `_auth.tsx`, moving pages under `_main/`, `_auth/` |
| 3 | `<Link to>` (typed) instead of `next/link` `href` | "Ask a question" button on home | NavLinks, LeftSideBar, cards, Metric, navbar… |
| 4 | Search params: `validateSearch` + `Route.useSearch()` + `useNavigate` | read `query`/`filter` on home; rewrite `LocalSearch` | `HomeFilter`, any other `useSearchParams` |
| 5 | `loader` + `Route.useLoaderData()` | home page returns `questions` from a loader | other pages that fetch data |
| 6 | Server route: `server.handlers.{GET,POST}` | `app/api/users/route.ts` | the other 9 API routes, `lib/handlers/error.ts` |
| 7 | Server function: `createServerFn().validator().handler()` | `signInWithCredentials` | the rest of `lib/action/*` |
| 8 | Route guard: `beforeLoad` + `redirect()` | protect `/ask-question` | other protected routes, `middleware.ts` removal |
| — | `next/image` → `<img>` | none, it's mechanical | all of it |
| — | Auth.js core setup (step 07) | do it together — one-off, not a pattern | — |

## Next exercise: #2, layout route

Why `_main` and not `(root)`: in TanStack, `(group)` folders are for organising
files. The documented way to wrap routes in a layout without adding to the URL
is a **pathless route**: a file `_main.tsx` plus a folder `_main/` whose routes
it wraps.

From the docs:
- `(folder)`: "purely organizational and do not affect the route tree or
  component tree in any way." So `(root)` keeps `root` out of the URL, but it
  cannot render a navbar/sidebar around its pages.
  (https://tanstack.com/router/latest/docs/framework/react/routing/routing-concepts#pathless-route-group-directories)
- `_name`: "Pathless Layout Routes are used to wrap child routes with additional
  components and logic. However, pathless layout routes do not require a
  matching `path` in the URL."
  (https://tanstack.com/router/latest/docs/framework/react/routing/routing-concepts#pathless-layout-routes)

Next.js `(group)` does both jobs (no URL + its own `layout.tsx`). TanStack
splits them: `(group)` = no URL only, `_name` = no URL **and** a layout.

1. `git mv "src/routes/(root)/layout.tsx" src/routes/_main.tsx`
2. `git mv "src/routes/(root)/index.tsx" src/routes/_main/index.tsx`
3. In `_main.tsx`:
   - `export const Route = createFileRoute("/_main")({ component: MainLayout })`
   - the component takes **no props**; replace `{children}` with `<Outlet />`
     (both imported from `@tanstack/react-router`)
   - delete `export default`
4. Save, start `pnpm dev`. The plugin rewrites the path string in
   `_main/index.tsx` to `"/_main/"` and regenerates `routeTree.gen.ts`.
5. Check: `/` shows navbar + sidebars around "All questions".
   Open `src/routeTree.gen.ts`: the index route's `getParentRoute` now points at `_main`.

### Step 3 explained: before / after

**Before** (Next.js, `src/routes/(root)/layout.tsx`):
```tsx
import type { ReactNode } from 'react'

const RootLayout = ({ children }: { children: ReactNode }) => {   // (a) receives children
  return (
    <main>
      ...
      <div className='mx-auto w-full max-w-5xl'>{children}</div>  {/* (b) */}
      ...
    </main>
  )
}
export default RootLayout                                          // (c)
```

**After** (TanStack, `src/routes/_main.tsx`):
```tsx
import { createFileRoute, Outlet } from '@tanstack/react-router'   // new import

export const Route = createFileRoute('/_main')({                   // (c) replaces export default
  component: MainLayout,
})

function MainLayout() {                                            // (a) no props
  return (
    <main>
      ...
      <div className='mx-auto w-full max-w-5xl'><Outlet /></div>   {/* (b) */}
      ...
    </main>
  )
}
```

- (c) Next finds a layout because the file is *named* `layout.tsx` and takes its
  `export default`. TanStack reads the `Route` export of every file in
  `src/routes/` instead. Same idea as the home page you already did.
- (a) Next calls your layout and *passes the page in* as `children`. TanStack
  doesn't pass anything; the router itself knows which child route matches
  the URL.
- (b) `<Outlet />` is that "child route goes here" placeholder. At `/` it renders
  `_main/index.tsx`; at `/tags` it renders `_main/tags.tsx`. Same spot where
  `{children}` was, so the markup doesn't change.

Questions to answer for yourself afterwards:
- What would the URL be if the file was `main.tsx` (no underscore)?
- Where does `<Outlet />` get its content from?

Then tell Claude "do the rest of #2" and it moves the other pages and `_auth.tsx`.

## Docs
- Pathless layout routes: https://tanstack.com/router/latest/docs/framework/react/routing/routing-concepts#pathless-layout-routes
- Outlet: https://tanstack.com/router/latest/docs/framework/react/guide/outlets
- Links: https://tanstack.com/router/latest/docs/framework/react/guide/navigation
- Search params: https://tanstack.com/router/latest/docs/framework/react/guide/search-params
