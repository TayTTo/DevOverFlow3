# 06 — `[MISSING_EXPORT] "Route" is not exported by "src/routes/__root.tsx"`

## Symptom
`pnpm build` fails:
```
[MISSING_EXPORT] "Route" is not exported by "src/routes/__root.tsx".
 1 │ import { Route as rootRouteImport } from "./routes/__root";
```
`__root.tsx` was edited to:
```tsx
const rootRouteImport = async ({ children }) => { ... };
export default rootRouteImport;
```

## Cause: reading `import { A as B }` backwards
```ts
import { Route as rootRouteImport } from "./routes/__root";
//       ^^^^^    ^^^^^^^^^^^^^^^
//       name the FILE must export   local nickname, used only inside routeTree.gen.ts
```
`as` renames something **after** it is imported. The file must export something
called **`Route`**, as a **named** export. `rootRouteImport` is just the name the
generated file uses for it internally. Your file never has to mention it.

The edit got two things wrong:
| Required | What the file had |
|---|---|
| a **named** export (`export const Route`) | a **default** export (`export default`) |
| called `Route` | called `rootRouteImport` |
| a route **object** made with `createRootRoute()` | a React **component** |

This is the same rule as lesson 05. Every file in `src/routes`, including
`__root.tsx`, must export a `Route`. `__root.tsx` uses `createRootRoute`
instead of `createFileRoute`.

## Second problem in the same file
The component is `async` and does `await auth()`. That is a Next.js Server
Component feature. In TanStack, components are always synchronous. Server data
comes from `beforeLoad` / `loader` (see
[`tanstack-migration-steps/07-auth.md`](../tanstack-migration-steps/07-auth.md)).
The `next/font` variables (`inter.className`) and `<SessionProvider>` also can't
stay ([lesson 03](03-fonts-from-npm.md), step 07).

## Fix
Replace the whole file with the version from
[`tanstack-migration-steps/02`](../tanstack-migration-steps/02-router-and-root-route.md):
```tsx
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import type { ReactNode } from "react";
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import appCss from "../globals.css?url";

export const Route = createRootRoute({            // ← the export the build wants
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Devflow" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/images/site-logo.svg" },
      { rel: "stylesheet", href: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css" },
    ],
  }),
  shellComponent: RootDocument,
  component: () => <Outlet />,
});

function RootDocument({ children }: { children: ReactNode }) {   // not async
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="font-inter antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        <Toaster />
        <Scripts />
      </body>
    </html>
  );
}
```
Mapping from the old file:
| Old | New |
|---|---|
| `const session = await auth()` | removed. Session is added in step 07 via `beforeLoad` |
| `<SessionProvider>` | removed (step 07) |
| `inter.className spaceGrotesk.variable` | `font-inter` (Fontsource + `@theme`, lesson 03) |
| `<header><link devicon/></header>` | `links` in `head()` |
| test `<h1>This is gotesk</h1>` | deleted |
| `export default` | `export const Route` |

The CSS lives at `src/globals.css` (moved from `app/globals.css`, same name).
The `?url` path is relative to `__root.tsx`, so it's `../globals.css?url`.
Why `?url` + `links` + `<HeadContent />`: see [lesson 09](09-css-and-scripts-in-root.md).

## Verify
`pnpm build` gets past `routeTree.gen.ts`. The next error, if any, will
name a different file. That means progress (lesson 02).

## Lesson
- `import { X as Y }`: **X** is what the other file must export. **Y** is only a local nickname.
- Don't edit a source file to match names you see inside a **generated** file.
  Read the generated file to learn what it *expects*, then give it that.

## Docs: what the official docs actually say
- **Routing concepts → "The Root Route"**: *"To create a root route, call the
  `createRootRoute()` function and export it as the `Route` variable in your route file"*.
  https://tanstack.com/router/latest/docs/framework/react/routing/routing-concepts#the-root-route
- **Start routing guide → "Defining Routes"**: *"To define a route, use the
  `createFileRoute` function to export the route as the `Route` variable."*
  The "The Root Route" section on the same page shows `export const Route = createRootRoute({...})`.
  https://tanstack.com/start/latest/docs/framework/react/guide/routing
- **Migrate from Next.js**: maps `app/layout.tsx` → `src/routes/__root.tsx` in a
  table, but shows **no code** for the root. That gap is why this mistake is easy to make.
  https://tanstack.com/start/latest/docs/framework/react/migrate-from-next-js
- **Not in the docs**: an explicit "default exports don't work" warning, and any
  statement that route components can't be `async`. The async rule comes from
  React itself: only React Server Components may be async, and TanStack Start
  renders normal components.
- MDN `import` (aliases, named vs default): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import
