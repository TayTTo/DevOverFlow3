# 06 — Server actions → server functions

## Goal
`signUpWithCredentials` / `signInWithCredentials` run on the server and are
called from the forms, without `"use server"`.

## Why
`"use server"` is a React Server Components feature compiled by Next. In Start
the equivalent is `createServerFn`: the handler body runs only on the server; on
the client the call becomes an RPC `fetch`.

## 1. `lib/handlers/action.ts`
- Delete the `"use server"` line (it's a helper, not an endpoint).
- Fix the wrong import: `Session` comes from `inspector/promises` (Node debugger!).
  Use the Auth.js type after step 07: `import type { Session } from "@auth/core/types"`.
- `auth()` → `getSession()` (step 07).

## 2. `lib/action/auth.action.ts`
```ts
import { createServerFn } from "@tanstack/react-start";

export const signUpWithCredentials = createServerFn({ method: "POST" })
  .inputValidator((data: AuthCredentials) => data)   // real validation stays in action()
  .handler(async ({ data: params }): Promise<ActionResponse> => {
    const validationResult = await action({ params, schema: signUpSchema });
    if (validationResult instanceof Error) {
      return handleError(validationResult) as ErrorResponse;
    }
    // ...same body as before...
  });

export const signInWithCredentials = createServerFn({ method: "POST" })
  .inputValidator((data: Pick<AuthCredentials, "email" | "password">) => data)
  .handler(async ({ data: params }) => { /* same body */ });
```
Remove from this file:
- `import { redirect } from "next/navigation"` (unused).
- `import { signIn } from "next-auth/react"` — that is a **browser** API; calling
  it inside a server action never set a cookie. Signing in happens on the client
  after the server function succeeds (step 07).

Also fix while here: `User.create([...])` / `Account.create(...)` don't pass
`{ session }`, and there is no `commitTransaction()`, so the transaction does
nothing. Pass `{ session }` to both creates and call `await session.commitTransaction()`
before returning success.

## 3. Calling it from the pages
Server functions take `{ data }`:
```tsx
// src/routes/_auth/sign-up.tsx
<AuthForm
  formType="SIGN_UP"
  schema={signUpSchema}
  defaultValues={{ email: "", password: "", username: "", name: "" }}
  onSubmit={(data) => signUpWithCredentials({ data })}
/>
```

## Rule of thumb for later features
| Need | Use |
|---|---|
| Form submit / mutation from your own UI | `createServerFn({ method: "POST" })` |
| Data for a page | `createServerFn()` (GET) called in the route `loader` |
| Public URL others call (webhooks, OAuth callbacks, `curl`) | server route (step 05) |

Keep mongoose/bcrypt imports in files only used by server functions or server
routes so they never end up in the browser bundle.

## Verify
Sign up a new user → the network tab shows a POST to `/_serverFn/...`, the user
and account appear in MongoDB, `{ success: true }` returns.

## Docs
- Server functions: https://tanstack.com/start/latest/docs/framework/react/guide/server-functions
