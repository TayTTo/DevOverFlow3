# 05 — "Route file … does not export a Route"

## Symptom
`pnpm dev` prints this for every file under `src/routes/(root)` and `src/routes/(auth)`:
```
Warning: Route file ".../src/routes/(root)/jobs/page.tsx" does not export a Route.
This file will not be included in the route tree.
If this file is not intended to be a route ... Rename the file to "-page.tsx"
```
The same block shows up again every time a file changes. The route generator
re-runs on each save, so you see one repeated problem, not many separate ones.

## Cause
The files were **moved** from `app/` to `src/routes/` but not **converted**.
TanStack's file-based routing has two rules, and Next-style files break both:

1. **Every file in `src/routes` must `export const Route = createFileRoute(...)`.**
   A Next page does `export default function Page()`. The generator ignores that.
2. **`page.tsx` and `layout.tsx` are not special names.** TanStack doesn't know
   them. If `(root)/jobs/page.tsx` exported a Route, its URL would be
   **`/jobs/page`**, not `/jobs`.

## ⚠️ Don't follow the suggested fix
The warning suggests renaming to `-page.tsx`. A `-` prefix means *"this isn't a
route, ignore it"*. That would silence the warning by **hiding all your pages**.
The prefix exists for helper files kept next to routes (e.g. `-components/Card.tsx`).
Vite's hint in lesson 02 was misleading in the same way: the tool tells you how to
quiet the message, not how to fix your app.

## Fix
### 1. Rename to TanStack names
Next → TanStack:

| Next.js | TanStack (flat files, used in step 03) | TanStack (folders) |
|---|---|---|
| `(root)/layout.tsx` | `_main.tsx` | `_main/route.tsx` |
| `(root)/page.tsx` | `_main/index.tsx` | `_main/index.tsx` |
| `(root)/jobs/page.tsx` | `_main/jobs.tsx` | `_main/jobs/index.tsx` |
| `(auth)/layout.tsx` | `_auth.tsx` | `_auth/route.tsx` |
| `(auth)/sign-in/page.tsx` | `_auth/sign-in.tsx` | `_auth/sign-in/index.tsx` |

Remember it this way: **`layout.tsx` → `route.tsx`** (or `_name.tsx`),
**`page.tsx` → `index.tsx`**, **`(group)` with a layout → `_group`**.

> `(group)` folders exist in TanStack too, but there they only organize files.
> They can't hold a layout. Your groups do have layouts, so use `_main` / `_auth`.

Flat version, run from the project root:
```bash
cd src/routes
git mv "(root)" _main
git mv "(auth)" _auth
git mv _main/layout.tsx _main.tsx
git mv _main/page.tsx   _main/index.tsx
for p in ask-question collections community jobs profile tags; do
  git mv "_main/$p/page.tsx" "_main/$p.tsx" && rmdir "_main/$p"
done
git mv _auth/layout.tsx _auth.tsx
for p in sign-in sign-up; do
  git mv "_auth/$p/page.tsx" "_auth/$p.tsx" && rmdir "_auth/$p"
done
cd -
```

### 2. Export a Route from each file
Page:
```diff
+ import { createFileRoute } from "@tanstack/react-router";
+
+ export const Route = createFileRoute("/_main/jobs")({ component: Jobs });
+
- const Jobs = () => {
+ function Jobs() {
    return <h1 className="h1-bold">Jobs</h1>;
  }
- export default Jobs;
```
Layout: same, plus `{children}` → `<Outlet />` (see
[`tanstack-migration-steps/03`](../tanstack-migration-steps/03-pages-to-file-routes.md)).

Tip: write only `export const Route = createFileRoute("")({ component: Jobs })`
and save. The generator fills in the correct path string for you.

## Verify
- The warnings are gone after a save.
- `src/routeTree.gen.ts` contains `/_main/jobs`, `/_auth/sign-in`, etc.
- `http://localhost:3000/jobs` renders inside the sidebar layout, and `/sign-in` renders inside the auth card.

## Side note: `DEP0205 module.register() is deprecated`
That line is a Node.js warning from a dev tool's loader, not from your code. It
has nothing to do with routes. Ignore it. It goes away when the tool updates.

## Lesson
1. Moving files isn't migrating them. Each framework has its own **filename
   conventions** (`page.tsx` vs `index.tsx`) and **export conventions**
   (`export default` vs `export const Route`).
2. When a warning offers to *ignore* a file, first ask whether the file
   **should** be ignored. Here it shouldn't.

## Docs
- File naming conventions: https://tanstack.com/router/latest/docs/framework/react/routing/file-naming-conventions
- Route groups vs pathless layouts: https://tanstack.com/router/latest/docs/framework/react/routing/routing-concepts
