# 03 — Pages → file routes

## Goal
Every page renders at the same URL as before, inside the right layout.

## 1. File mapping
Next route groups `(root)` / `(auth)` become **pathless layouts** — a file whose
name starts with `_` wraps its folder without adding to the URL.

| Next.js | TanStack Start | URL |
|---|---|---|
| `app/(root)/layout.tsx` | `src/routes/_main.tsx` | — |
| `app/(root)/page.tsx` | `src/routes/_main/index.tsx` | `/` |
| `app/(root)/ask-question/page.tsx` | `src/routes/_main/ask-question.tsx` | `/ask-question` |
| `app/(root)/collections/page.tsx` | `src/routes/_main/collections.tsx` | `/collections` |
| `app/(root)/community/page.tsx` | `src/routes/_main/community.tsx` | `/community` |
| `app/(root)/jobs/page.tsx` | `src/routes/_main/jobs.tsx` | `/jobs` |
| `app/(root)/profile/page.tsx` | `src/routes/_main/profile.tsx` | `/profile` |
| `app/(root)/tags/page.tsx` | `src/routes/_main/tags.tsx` | `/tags` |
| `app/(auth)/layout.tsx` | `src/routes/_auth.tsx` | — |
| `app/(auth)/sign-in/page.tsx` | `src/routes/_auth/sign-in.tsx` | `/sign-in` |
| `app/(auth)/sign-up/page.tsx` | `src/routes/_auth/sign-up.tsx` | `/sign-up` |

Later dynamic pages: `question/[id]/page.tsx` → `_main/question/$id.tsx`,
read with `Route.useParams()`.

> Why not `_root`? It is too easy to confuse with `__root.tsx`. If you are on the
> old branch, rename `src/routes/root/*` and `src/routes/auth/*` to the names above —
> folders named `root`/`auth` without `_` would put `/root/...` in the URL.

```bash
mkdir -p src/routes/_main src/routes/_auth
git mv "app/(root)/layout.tsx" src/routes/_main.tsx
git mv "app/(root)/page.tsx"   src/routes/_main/index.tsx
for p in ask-question collections community jobs profile tags; do
  git mv "app/(root)/$p/page.tsx" "src/routes/_main/$p.tsx"
done
git mv "app/(auth)/layout.tsx"         src/routes/_auth.tsx
git mv "app/(auth)/sign-in/page.tsx"   src/routes/_auth/sign-in.tsx
git mv "app/(auth)/sign-up/page.tsx"   src/routes/_auth/sign-up.tsx
```
`git mv` keeps history for each file.

## 2. Layout routes: `children` → `<Outlet />`
`src/routes/_main.tsx`:
```tsx
import { createFileRoute, Outlet } from "@tanstack/react-router";
import LeftSideBar from "@/components/navigation/LeftSideBar";
import Navbar from "@/components/navigation/navbar";
import RightSideBar from "@/components/navigation/RightSideBar";

export const Route = createFileRoute("/_main")({ component: MainLayout });

function MainLayout() {
  return (
    <main className="background-light850_dark100 relative">
      {/* ...same markup as before... */}
      <div className="mx-auto w-full max-w-5xl">
        <Outlet />   {/* was {children} */}
      </div>
    </main>
  );
}
```
Do the same for `_auth.tsx` (`createFileRoute("/_auth")`).

## 3. Page routes: `export default` → `export const Route`
```tsx
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_main/community")({ component: Community });

function Community() {
  return <h1 className="h1-bold">Community</h1>;
}
```
You don't have to type the path string: save the file and the Vite plugin fills
in / corrects `createFileRoute("...")` for you.

## 4. Pages that were async Server Components
`app/(root)/page.tsx` does `await auth()` at the top. Components can't be async
in TanStack — move the data fetching into a `loader` (step 07 gives you `getSession`):
```tsx
export const Route = createFileRoute("/_main/")({
  validateSearch: (s) => ({ query: (s.query as string) ?? "", filter: (s.filter as string) ?? "" }),
  loader: async () => ({ questions }),   // later: call a server function
  component: Home,
});

function Home() {
  const { questions } = Route.useLoaderData();
  const { query, filter } = Route.useSearch();
  // filter `questions` exactly like before using query/filter
}
```
Next gave you `searchParams` as a prop; here it is `Route.useSearch()`.

## Verify
Every URL in the table renders with its layout. Links still use `next/link`
and may error — that is step 04.

## Docs
- File-based routing & naming: https://tanstack.com/router/latest/docs/framework/react/routing/file-naming-conventions
- Loaders: https://tanstack.com/router/latest/docs/framework/react/guide/data-loading
