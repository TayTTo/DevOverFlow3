# 09 — Why CSS needs `?url` + `links` + `<HeadContent />` (and what `<Scripts />` does)

## Symptom
The page renders ("Home works"), but:
- no Tailwind styles: buttons are plain, fonts are default
- the browser tab shows the URL instead of "Devflow", and there's no favicon
- buttons, links and the theme switch do nothing when clicked

`src/routes/__root.tsx` had `head()` with `meta` and `links`, but the document was:
```tsx
<html lang="en" suppressHydrationWarning>
  <body className="font-inter antialiased">
    {children}
  </body>
</html>
```

## What the browser needs
For CSS to apply, the HTML the browser receives must contain:
```html
<head>
  <link rel="stylesheet" href="/assets/globals-abc123.css">
</head>
```
In Next.js, `import "./globals.css"` in `app/layout.tsx` produced that line for you.
In TanStack Start you build it yourself, and it takes **three pieces**.

## The three pieces
| # | Code | What it does | Without it |
|---|---|---|---|
| 1 | `import appCss from "../globals.css?url"` | `?url` asks Vite for the file's **address** (`/assets/globals-abc123.css`), not its contents | no address to link to |
| 2 | `{ rel: "stylesheet", href: appCss }` in `head().links` | puts the address on the list of head tags | address exists, but isn't on the list |
| 3 | `<head><HeadContent /></head>` | **prints** the `head()` list as real tags in `<head>` | list never printed → no CSS, no title, no favicon |

So `?url` gives the address, `links` adds it to the list, and `<HeadContent />` prints the list.
If any one piece is missing, no `<link>` tag reaches the browser.

`head()` alone is just data. `<HeadContent />` is what turns that data into tags.
The same goes for `meta` (title, description) and the favicon in `links`.

## `<Scripts />`: a separate job
The server sends finished HTML first, which is why "Home works" appears even without it.
`<Scripts />` prints the `<script>` tags that load React in the browser
(**hydration**). Without it the page is a static picture: `onClick`, `<Link>`
navigation and `next-themes` never run.

Put it at the end of `<body>`.

## Fix
File: `src/routes/__root.tsx`. Only the marked lines change:
```tsx
import appCss from "../globals.css?url";                   // 1

export const Route = createRootRoute({
  head: () => ({
    meta: [ /* unchanged */ ],
    links: [
      { rel: "stylesheet", href: appCss },                  // 2
      { rel: "icon", href: "/images/site-logo.svg" },
    ],
  }),
  component: RootComponent,
});

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />                                     {/* 3 */}
      </head>
      <body className="font-inter antialiased">
        {children}
        <Scripts />                                         {/* hydration */}
      </body>
    </html>
  );
}
```
The path is relative to `__root.tsx`: `src/routes/` → `../` → `src/globals.css`.

## Verify
- The tab title says **Devflow** with the logo → `<HeadContent />` works
- shadcn `<Button>` has its dark rounded style → CSS is linked
- DevTools → Elements → `<head>` contains `<link rel="stylesheet" href="/assets/...css">`
- a button with `onClick={() => alert("hi")}` shows the alert → `<Scripts />` works

## Why not just `import "../globals.css"`?
A plain import lets Vite add the CSS from JavaScript **after** the page loads.
That's too late for the server-rendered HTML, so the page flashes unstyled first.
Listing the file in `links` puts it in the HTML from the start.

## Lesson
In Next, the framework assembled `<head>` from conventions (`metadata`, CSS imports).
In TanStack Start, `__root.tsx` **is** the HTML document. Anything the browser needs
has to be printed there: head tags with `<HeadContent />`, the JavaScript with `<Scripts />`.

## Docs
- TanStack Start, Tailwind CSS Integration (CSS via `?url` + `links`):
  https://tanstack.com/start/latest/docs/framework/react/guide/tailwind-integration
- Vite, Explicit URL Imports (what `?url` means):
  https://vite.dev/guide/assets#explicit-url-imports
- TanStack Router, Document Head Management (`head()`, `<HeadContent />`, `<Scripts />`):
  https://tanstack.com/router/latest/docs/framework/react/guide/document-head-management
