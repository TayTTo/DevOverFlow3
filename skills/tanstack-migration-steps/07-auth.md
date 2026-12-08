# 07 — Auth: `next-auth` → Auth.js core

## Goal
GitHub, Google and credentials login keep working with the same callbacks in `auth.ts`.

## Why this option
`next-auth` v5 is Auth.js **plus** a Next.js adapter (`cookies()`, `headers()`,
middleware). The core, `@auth/core`, is framework-free: it takes a Web `Request`
and returns a `Response` — exactly what a TanStack server route gives you.
Your providers and `signIn`/`jwt`/`session` callbacks move over unchanged.

(Alternative: Better Auth has a first-class TanStack Start integration, but it
brings its own user/account schema — a bigger change to `database/`.)

## 1. Install
```bash
npm i @auth/core
```

## 2. `auth.ts` → `lib/auth.server.ts`
```ts
import { Auth, type AuthConfig } from "@auth/core";
import type { Session } from "@auth/core/types";
import GitHub from "@auth/core/providers/github";
import Google from "@auth/core/providers/google";
import Credentials from "@auth/core/providers/credentials";

export const authConfig: AuthConfig = {
  basePath: "/api/auth",
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  providers: [
    GitHub({ clientId: process.env.AUTH_GITHUB_ID, clientSecret: process.env.AUTH_GITHUB_SECRET }),
    Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET }),
    Credentials({ async authorize(credentials) { /* same as before */ } }),
  ],
  callbacks: { /* copy session, jwt, signIn unchanged */ },
};

/** Server-side replacement for next-auth's `auth()` */
export async function getSession(request: Request): Promise<Session | null> {
  const url = new URL(`${authConfig.basePath}/session`, request.url);
  const res = await Auth(new Request(url, { headers: request.headers }), authConfig);
  const data = await res.json();
  return data && Object.keys(data).length > 0 ? data : null;
}
```
Pass `clientId`/`clientSecret` explicitly: the automatic `AUTH_GITHUB_ID`
detection lives in the `next-auth` wrapper, not in core.

⚠️ Credentials `authorize` currently compares against `existingUser.password`,
but the hash is stored on the **Account** (`auth.action.ts`). Compare with
`existingAccount.password` or credential logins always fail.

## 3. Mount it: `src/routes/api/auth/$.ts`
```ts
import { createFileRoute } from "@tanstack/react-router";
import { Auth } from "@auth/core";
import { authConfig } from "@/lib/auth.server";

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => Auth(request, authConfig),
      POST: ({ request }) => Auth(request, authConfig),
    },
  },
});
```
OAuth callback URLs stay the same: `http://localhost:3000/api/auth/callback/github`.

## 4. Session for the UI: `lib/session.ts`
```ts
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { getSession } from "@/lib/auth.server";

export const getSessionFn = createServerFn().handler(() => getSession(getRequest()));
```
Load it once in `__root.tsx` and share it through router context:
```tsx
export const Route = createRootRoute({
  beforeLoad: async () => ({ session: await getSessionFn() }),
  // ...head, shellComponent...
});
```
Anywhere: `const { session } = Route.useRouteContext()` (in loaders: `context.session`).
This replaces `<SessionProvider>` and `useSession()`.

## 5. Client sign-in / sign-out: `lib/auth-client.ts`
Auth.js expects a POST with a CSRF token:
```ts
async function csrf() {
  const r = await fetch("/api/auth/csrf");
  return (await r.json()).csrfToken as string;
}

/** OAuth: full-page form POST so the browser follows the provider redirect */
export async function signIn(provider: "github" | "google", callbackUrl = "/") {
  const form = Object.assign(document.createElement("form"), {
    method: "POST",
    action: `/api/auth/signin/${provider}`,
  });
  for (const [name, value] of Object.entries({ csrfToken: await csrf(), callbackUrl })) {
    form.append(Object.assign(document.createElement("input"), { type: "hidden", name, value }));
  }
  document.body.append(form);
  form.submit();
}

/** Credentials: sets the session cookie, no page reload */
export async function signInWithPassword(email: string, password: string) {
  const res = await fetch("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken: await csrf(), email, password }),
  });
  return res.ok && !res.url.includes("error");
}

export async function signOut() {
  await fetch("/api/auth/signout", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken: await csrf() }),
  });
}
```
- `SocialAuthForm.tsx`: `import { signIn } from "@/lib/auth-client"`.
- `AuthForm.tsx` sign-up/sign-in: after the server function returns `success`,
  call `signInWithPassword(data.email, data.password)`, then
  `await router.invalidate()` (re-runs `beforeLoad` → fresh session) and navigate home.

## 6. Delete
`auth.ts`, `app/api/auth/[...nextauth]/route.ts`, `SessionProvider` usage, and
(step 10) the `next-auth` package.

## Verify
1. `GET /api/auth/providers` lists github, google, credentials.
2. GitHub login → back on `/`, `context.session.user.id` is the Mongo user id.
3. Credentials sign-up → logged in without reload.
4. Sign out → `GET /api/auth/session` returns `null`/`{}`.

## Docs
- Auth.js core reference: https://authjs.dev/reference/core
- Start authentication guide: https://tanstack.com/start/latest/docs/framework/react/guide/authentication
- Router context: https://tanstack.com/router/latest/docs/framework/react/guide/router-context
