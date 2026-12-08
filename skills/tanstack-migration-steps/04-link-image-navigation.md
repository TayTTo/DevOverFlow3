# 04 — `next/link`, `next/image`, `next/navigation`, `next/dynamic`

## Goal
No component imports from `next/*` anymore (except auth, step 07).

Find them all:
```bash
grep -rnE "from ['\"]next/(link|image|navigation|dynamic)" components src
```

## 1. `next/link` → `@tanstack/react-router`
```diff
- import Link from "next/link";
+ import { Link } from "@tanstack/react-router";

- <Link href={ROUTES.HOME}>
+ <Link to={ROUTES.HOME}>
```
Files: `Metric.tsx`, `QuestionCard.tsx`, `TagCard.tsx`, `LeftSideBar.tsx`,
`RightSideBar.tsx`, `navbar/index.tsx`, `MobileNavigation.tsx`, `NavLinks.tsx`,
`AuthForm.tsx`, `_main/index.tsx`.

`to` is type-checked against your route tree. For dynamic URLs built by
`ROUTES.QUESTION(id)` (a plain string) TypeScript may complain until those routes
exist; the typed form is `<Link to="/question/$id" params={{ id }}>`.

## 2. `next/image` → `<img>`
Vite has no image optimizer. Replace with a plain tag, keep `width/height`
(prevents layout shift):
```diff
- import Image from "next/image";
- <Image src="/icons/search.svg" alt="Search" width={20} height={20} />
+ <img src="/icons/search.svg" alt="Search" width={20} height={20} />
```
`fill` → `className="absolute inset-0 h-full w-full object-cover"` on the img.
`next.config.ts → images.remotePatterns` is no longer needed — `<img>` loads any URL.

## 3. `next/navigation` hooks
| Next | TanStack |
|---|---|
| `useRouter().push(url)` | `const navigate = useNavigate(); navigate({ to: url })` |
| `router.push(url, { scroll: false })` | `navigate({ to: url, resetScroll: false })` |
| `usePathname()` | `useLocation({ select: (l) => l.pathname })` |
| `useSearchParams().get("q")` | `useSearch({ strict: false }).q` |
| `redirect()` (server) | `throw redirect({ to: "/" })` |

### `NavLinks.tsx`
```tsx
import { Link, useLocation } from "@tanstack/react-router";
const pathname = useLocation({ select: (l) => l.pathname });
```
(Or delete the manual `isActive` logic and use `<Link activeProps={{ className: "..." }}>`.)

### `LocalSearch.tsx` and `HomeFilter.tsx`
These build query strings by hand with `formUrlQuery`/`removeUrlQuery`.
TanStack manages search params as an object, so the helpers go away:
```tsx
import { useNavigate, useSearch } from "@tanstack/react-router";

const search = useSearch({ strict: false }) as { query?: string; filter?: string };
const navigate = useNavigate();

// set
navigate({ to: ".", search: (prev) => ({ ...prev, query: searchQuery }), resetScroll: false });
// remove
navigate({ to: ".", search: (prev) => ({ ...prev, query: undefined }), resetScroll: false });
```
`to: "."` means "stay on the current page". Once both components are converted,
`lib/url.ts` can be deleted.

## 4. `next/dynamic` (MDX editor in `QuestionForm.tsx`)
The editor must not render on the server:
```tsx
import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";

const Editor = lazy(() => import("@/components/editor"));

<ClientOnly fallback={<div className="min-h-[350px]" />}>
  <Suspense fallback={null}>
    <Editor ... />
  </Suspense>
</ClientOnly>
```

## 5. `"use client"`
Delete the line everywhere (optional — Vite ignores it).

## Verify
```bash
grep -rnE "from ['\"]next/" components src   # only next-auth hits left
```
Click every sidebar link, type in the search box (URL updates), toggle a filter,
open `/ask-question` (editor loads, no SSR error).

## Docs
- Navigation: https://tanstack.com/router/latest/docs/framework/react/guide/navigation
- Search params: https://tanstack.com/router/latest/docs/framework/react/guide/search-params
