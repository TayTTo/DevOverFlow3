# 05 — API routes → server routes

## Goal
All `/api/*` endpoints answer exactly as before (same URLs, same JSON), without `next/server`.

## 1. File mapping
Server routes live in `src/routes` too. Use `index.ts` for the collection so it
doesn't become a parent of `$id`.

| Next.js | TanStack Start |
|---|---|
| `app/api/route.ts` | `src/routes/api/index.ts` |
| `app/api/users/route.ts` | `src/routes/api/users/index.ts` |
| `app/api/users/[id]/route.ts` | `src/routes/api/users/$id.ts` |
| `app/api/users/email/route.ts` | `src/routes/api/users/email.ts` |
| `app/api/accounts/[id]/route.ts` | `src/routes/api/accounts/$id.ts` |
| `app/api/accounts/provider/route.ts` | `src/routes/api/accounts/provider.ts` |
| `app/api/auth/signin-with-oauth/route.ts` | `src/routes/api/auth/signin-with-oauth.ts` |
| `app/api/auth/[...nextauth]/route.ts` | `src/routes/api/auth/$.ts` (step 07) |
| `app/api/tickets/route.ts` | `src/routes/api/tickets/index.ts` |
| `app/api/tickets/[id]/route.ts` | `src/routes/api/tickets/$id.ts` |
| `app/api/tickets/search/route.ts` | `src/routes/api/tickets/search.ts` |

`signin-with-oauth.ts` and `$.ts` can live side by side: the more specific route wins.

## 2. Shape of a server route
Before (`app/api/users/[id]/route.ts`):
```ts
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  ...
  return NextResponse.json({ success: true, data: user }, { status: 200 });
}
```
After (`src/routes/api/users/$id.ts`):
```ts
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/users/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { id } = params;            // not a Promise anymore
        try {
          await dbConnect();
          const user = await User.findById(id);
          if (!user) throw new NotFoundError("User");
          return Response.json({ success: true, data: user }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as Response;
        }
      },
      PUT: async ({ request, params }) => { const body = await request.json(); /* ... */ },
      DELETE: async ({ params }) => { /* ... */ },
    },
  },
});
```
Mechanical rules:
- `NextResponse.json(...)` → `Response.json(...)` (Web standard, same arguments).
- `{ params }` second argument → `params` inside the handler context, already resolved.
- `request: NextRequest` → `request: Request`; `req.nextUrl.searchParams` → `new URL(request.url).searchParams`.
- Body stays `await request.json()`.

## 3. Shared code that imports `next/server`
`lib/handlers/error.ts`:
```diff
- import { NextResponse } from "next/server";
- return responseType === "api" ? NextResponse.json(responseContent, { status }) : { status, ...responseContent };
+ return responseType === "api" ? Response.json(responseContent, { status }) : { status, ...responseContent };
```
`types/global.d.ts`:
```diff
- import { NextResponse } from "next/server";
- type APIErrorResponse = NextResponse<ErrorResponse>;
- type APIResponse<T = null> = NextResponse<SuccessResponse<T> | ErrorResponse>;
+ type APIErrorResponse = Response;
+ type APIResponse = Response;
```
⚠️ Removing the top-level `import` turns `global.d.ts` back into a *global* script,
which is what you want for `ActionResponse` etc. to be available without imports.

## 4. Fix while you're here
`app/api/users/route.ts` returns `{ sucess: true }` (typo) in POST — clients
checking `success` treat it as a failure.

## Verify
Use `curl.http` (REST Client) or:
```bash
curl -s localhost:3000/api/users | head
curl -s -X POST localhost:3000/api/accounts/provider -H 'content-type: application/json' -d '{"providerAccountId":"x"}'
```
Responses should match what Next returned.

## Docs
- Server routes: https://tanstack.com/start/latest/docs/framework/react/guide/server-routes
