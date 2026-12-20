# 11 — Tour of the migrated code: one file per TanStack pattern

The app now runs on TanStack Start with no `next/*` imports (except `auth.ts`,
which step 07 replaces). Read the files below in order; each one shows **one**
pattern, with a `PATTERN:` comment at the spot that matters. Each has a small
exercise: do it, run `pnpm dev`, and check the result in the browser.

To see the Next.js version next to the TanStack one for any part, run
`make migrate` (lists the steps), then e.g. `make migrate navbar` or `make migrate api`.

## 1. Root route: `src/routes/__root.tsx`
Next.js `app/layout.tsx` → `createRootRoute`. `head()` replaces `metadata`,
`<HeadContent />` renders it, `<Scripts />` loads the client JS.
**Try:** change the `title` in `head()`. Look at the browser tab.

## 2. Layout route: `src/routes/_main.tsx`
`{children}` → `<Outlet />`. The `_` prefix = pathless: wraps `_main/*` without
adding `/main` to the URL.
**Try:** rename it in your head to `main.tsx`. What URL would `/tags` become? (`/main/tags`)

## 3. Page route + Link: `src/routes/_main/index.tsx`
`createFileRoute('/_main/')({ component })`, and `<Link to="/ask-question">`.
**Try:** change `to="/ask-question"` to `to="/ask-questions"`. Run `pnpm exec tsc --noEmit`:
TypeScript catches the typo, because `to` is checked against your routes.

## 4. Search params: `src/routes/_main/index.tsx` + `components/search/LocalSearch.tsx` + `components/filter/HomeFilter.tsx`
`validateSearch` (a zod schema) types `?query=&filter=`. Components update the URL with
`navigate({ to: ".", search: (prev) => ({ ...prev, query }) })`: an object, not a string.
**Try:** type in the search box and watch the URL change. Open `/?query=node` directly.

## 5. Loader: `src/routes/_main/index.tsx`
`loader` runs before the page renders, `Route.useLoaderData()` reads it, typed.
`loaderDeps` makes it re-run when `query`/`filter` change.
**Try:** add `console.log("loader ran", deps)` in the loader. When does it print, server
terminal or browser console? (Both: server on first load, browser on client navigation.)

## 6. Dynamic route: `src/routes/_main/question/$id.tsx`
`[id]` → `$id`. `params.id` is a plain string (no `await params`).
`throw notFound()` shows `notFoundComponent`. Open `/question/1`, then `/question/999`.
**Try:** in a card, write `<Link to="/question/$id">` without `params`. What does TypeScript say?

## 7. Server route (API): `src/routes/api/users/index.ts`
`app/api/**/route.ts` → `server: { handlers: { GET, POST } }`.
`NextResponse.json` → `Response.json`. Same URLs as before. Test with `curl.http`.
**Try:** add a `GET` handler to `src/routes/api/tickets/search.ts` that also accepts `?status=open`.

## 8. Server function: `lib/action/auth.action.ts`
`"use server"` → `createServerFn({ method: "POST" }).validator(...).handler(...)`.
Called as `signUpWithCredentials({ data })` (see `src/routes/_auth/sign-up.tsx`).
**Try:** sign up, then open DevTools → Network. Find the request to `/_serverFn/...`.
That fetch is what the server function call turned into.

## 9. Client-only component: `components/forms/QuestionForm.tsx`
`next/dynamic(..., { ssr: false })` → `React.lazy` + `<ClientOnly>`.

## Rule of thumb: route, server route, or server function?
| You need... | Use |
|---|---|
| A page | route with `component` (+ `loader` for its data) |
| A URL others call (curl, webhooks, OAuth callbacks) | server route (`server.handlers`) |
| Your own UI calling server code (forms, mutations) | server function (`createServerFn`) |

## Not migrated yet (step 07: auth)
- `auth.ts` (next-auth config) and `middleware.ts`: unused now, kept as reference.
- Sign-up/sign-in check the password and write to MongoDB, but **don't create a
  login session yet** (look for `TODO(step 07 auth)`).
- GitHub/Google buttons show a "not migrated yet" message.
- `/api/auth/[...nextauth]` was removed; Auth.js gets its own route in step 07.

## Known issues (not from the migration)
- `vp build` fails on `@import 'tailwindcss'` (dev works). Fix: switch from
  `@tailwindcss/postcss` to the `@tailwindcss/vite` plugin.
- `database/vote.model.ts` has a type error (`IVoteDoc` extends two conflicting types).
