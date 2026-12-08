# 08 — `middleware.ts` → route guards

## Goal
Signed-out users can't open private pages; signed-in users skip sign-in/sign-up.

## Why
`middleware.ts` (`export { auth as middleware }`) ran Auth.js on every request.
In TanStack the session is already loaded in `__root` `beforeLoad` (step 07), so
child routes just read it from `context` — guards run both on the server (first
load) and on the client (navigation).

## 1. Private page
```tsx
// src/routes/_main/ask-question.tsx
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_main/ask-question")({
  beforeLoad: ({ context, location }) => {
    if (!context.session) {
      throw redirect({ to: "/sign-in", search: { redirect: location.href } });
    }
  },
  component: AskQuestion,
});
```
Many private pages? Group them under a pathless layout `_main/_protected.tsx`
with the guard once and move the pages into `_main/_protected/`.

## 2. Auth pages for guests only
```tsx
// src/routes/_auth.tsx
beforeLoad: ({ context }) => {
  if (context.session) throw redirect({ to: "/" });
},
```

## 3. Type the context
So `context.session` is typed, create the root with context:
```tsx
// __root.tsx
import { createRootRouteWithContext } from "@tanstack/react-router";
import type { Session } from "@auth/core/types";

export const Route = createRootRouteWithContext<{ session?: Session | null }>()({ ... });
```
```tsx
// router.tsx
createRouter({ routeTree, context: { session: undefined }, ... });
```

## 4. Protect server functions / API too
A guard on the page doesn't protect the endpoint behind it. In server
functions, `action({ authorize: true })` already returns `UnauthorizedError` —
just make sure it calls `getSession(getRequest())` (step 06).

## 5. Delete `middleware.ts`

## Verify
- Logged out: `/ask-question` → redirected to `/sign-in?redirect=...`.
- Logged in: `/sign-in` → redirected to `/`.
- Works both by typing the URL (server) and clicking a link (client).

## Docs
- Authenticated routes: https://tanstack.com/router/latest/docs/framework/react/guide/authenticated-routes
