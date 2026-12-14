# 10 — Why renaming a route file fixes `createFileRoute("...")` by itself

## What you see
Move `src/routes/(root)/index.tsx` to `src/routes/_main/index.tsx` and save.
The line `createFileRoute("/(root)/")` turns into `createFileRoute("/_main/")`,
and `src/routeTree.gen.ts` changes too. You didn't type either change.

## Who does it
`tanstackStart()` in `vite.config.ts` includes the **TanStack Router generator**.
While `pnpm dev` (or `pnpm build`) runs, it watches `src/routes/`. Whenever a
file there is added, renamed, moved or deleted, it:

1. works out the route path from the file's **name and location**
   (`_main/index.tsx` → id `/_main/`, URL `/`)
2. **rewrites the string** in that file's `createFileRoute("...")` if it doesn't match
3. **regenerates `routeTree.gen.ts`**, the file that wires every route to its
   parent and holds the types for `<Link to>`, `useParams` and so on
4. if the new file is **empty**, writes a starter route template into it

So the file path is what counts. The string is just a copy of it that the
generator keeps in sync, which is how TypeScript can check it.

## What it does NOT do
- Change imports, the component, or anything other than that one string.
- Turn `export default` into `export const Route`. A file with no `Route`
  export gives the "does not export a Route" warning (lesson 05).
- Run when the dev server is stopped. If you rename a file then, start
  `pnpm dev` once and the generator catches up.

## Lesson
Don't edit `routeTree.gen.ts` or fight the path string. Name and place the
file correctly, and the generator does the rest.

## Docs
- File-based routing: https://tanstack.com/router/latest/docs/framework/react/routing/file-based-routing
- Generator / plugin options: https://tanstack.com/router/latest/docs/framework/react/api/file-based-routing
