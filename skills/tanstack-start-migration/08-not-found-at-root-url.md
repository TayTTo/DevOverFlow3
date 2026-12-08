# 08 — "Not Found" on `http://localhost:5173/`

## Symptom
`pnpm dev` runs, `__root.tsx` exports `Route`, but opening `/` shows **Not Found**.

## Cause 1: nothing is mapped to `/`
TanStack uses its own file names, not Next's. Files copied from `app/` keep Next names:

| File | Next.js URL | TanStack URL |
|---|---|---|
| `routes/root/page.tsx` | `/` (from `(root)/page.tsx`) | **`/root/page`** |
| `routes/root/tags/page.tsx` | `/tags` | `/root/tags/page` |
| `routes/root/layout.tsx` | layout | `/root/layout` (a page, not a layout!) |

Two rules are different:
- **`page.tsx` means nothing in TanStack.** The page for a folder is `index.tsx`.
- **`layout.tsx` means nothing either.** The layout for a folder is `route.tsx`
  (renders `<Outlet />`).
- Next's `(root)` group folder lost its brackets and became `root`, a real URL segment.
  TanStack also supports `(name)` group folders, so keep the brackets.

So no file produces `/` → the router's built-in Not Found.

## Fix: rename to TanStack names
```
src/routes/
  __root.tsx
  (root)/
    route.tsx            ← was root/layout.tsx  (layout: renders <Outlet />)
    index.tsx            ← was root/page.tsx    → /
    tags/index.tsx       ← was root/tags/page.tsx → /tags
    ask-question/index.tsx
    ...
  (auth)/
    route.tsx            ← was auth/layout.tsx
    sign-in/index.tsx    → /sign-in
    sign-up/index.tsx    → /sign-up
```
Each file must also `export const Route = createFileRoute(...)({ component })`
instead of `export default` (lesson 05). Example `src/routes/(root)/index.tsx`:
```tsx
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(root)/")({ component: HomePage });

function HomePage() {
  return <h1>Home</h1>;
}
```
(The router plugin fills in the path string for you when you save an empty file.)

## Cause 2 (doesn't give a 404, but breaks the page): incomplete root document
The root used `component: RootComponent` with an `<html>` that had **no
`<head><HeadContent /></head>`** and **no `<Scripts />`**:
- no `<HeadContent />` → `head()` (title, favicon, CSS) never gets rendered
- no `<Scripts />` → React never hydrates, so clicks and links do nothing

Use `shellComponent` for the `<html>` document (see lesson 06):
```tsx
export const Route = createRootRoute({
  head: () => ({ /* meta, links */ }),
  shellComponent: RootDocument,
  component: () => <Outlet />,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="font-inter antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
```

## Check first: is it really the router's 404?
- Browser says **"can't connect"** → wrong port or server not running. Vite's
  default is **5173**. Use the URL the terminal prints.
- Plain page, blank, `Cannot GET /` → the plugin isn't loaded (lesson 01).
- Small **"Not Found"** text from the app → the router runs but no route matches (this lesson).

## Lesson
Same folder tree, different magic names. Next: `page` / `layout` / `(group)`.
TanStack: `index` / `route` / `(group)`. Open `src/routeTree.gen.ts` to see the
URLs the router actually built. If `/` isn't listed, nothing renders it.

## Docs
- File naming conventions: https://tanstack.com/router/latest/docs/framework/react/routing/file-naming-conventions
- Not-found errors: https://tanstack.com/router/latest/docs/framework/react/guide/not-found-errors
