# Skills — learning notes

One subfolder per topic, one file per lesson. Read in number order.

## tanstack-start-migration/
Moving DevOverFlow3 from Next.js 15 to TanStack Start (Vite).

- [01 — Why localhost:5173 returned 404](tanstack-start-migration/01-why-localhost-404.md)
- [02 — Reading a Vite error and reasoning to the fix](tanstack-start-migration/02-reading-vite-errors.md)
- [03 — Installing fonts from npm (replacing next/font)](tanstack-start-migration/03-fonts-from-npm.md)
- [04 — Reading pnpm audit deprecations and deciding what to fix](tanstack-start-migration/04-reading-pnpm-deprecations.md)
- [05 — "Route file does not export a Route"](tanstack-start-migration/05-route-file-does-not-export-route.md)
- [06 — MISSING_EXPORT "Route" in __root.tsx](tanstack-start-migration/06-missing-export-route-in-root.md)
- [07 — Next.js metadata → TanStack head()](tanstack-start-migration/07-next-metadata-to-head.md)
- [08 — "Not Found" on the root URL](tanstack-start-migration/08-not-found-at-root-url.md)
- [09 — Why CSS needs ?url + links + HeadContent (and what Scripts does)](tanstack-start-migration/09-css-and-scripts-in-root.md)
- [10 — Why renaming a route file fixes createFileRoute("...") by itself](tanstack-start-migration/10-route-generator-rewrites-paths.md)

## tanstack-migration-steps/
Step-by-step plan to migrate DevOverFlow3 from Next.js 15 to TanStack Start. Do in order.

- [00 — Overview and concept map](tanstack-migration-steps/00-overview.md)
- [01 — Install packages and configure Vite](tanstack-migration-steps/01-install-and-vite-config.md)
- [02 — Router and root route](tanstack-migration-steps/02-router-and-root-route.md)
- [03 — Pages → file routes](tanstack-migration-steps/03-pages-to-file-routes.md)
- [04 — Link, Image, navigation hooks, dynamic](tanstack-migration-steps/04-link-image-navigation.md)
- [05 — API routes → server routes](tanstack-migration-steps/05-api-routes-to-server-routes.md)
- [06 — Server actions → server functions](tanstack-migration-steps/06-server-actions-to-server-functions.md)
- [07 — Auth: next-auth → Auth.js core](tanstack-migration-steps/07-auth.md)
- [08 — middleware.ts → route guards](tanstack-migration-steps/08-protect-routes.md)
- [09 — Environment variables](tanstack-migration-steps/09-env-vars.md)
- [10 — Remove Next.js and final check](tanstack-migration-steps/10-cleanup-and-verify.md)
- [11 — Learn each pattern once, delegate the repetition](tanstack-migration-steps/11-learn-one-delegate-rest.md)

## git/
Everyday Git workflow.

- [01 — Tracking a remote branch and seeing what changed on the remote](git/01-tracking-remote-branches.md)
- [02 — Making an empty commit](git/02-empty-commit.md)
- [03 — Seeing remote updates without merging](git/03-inspect-remote-without-merging.md)
- [04 — Committing when something blocks the commit because of errors](git/04-commit-despite-errors.md)
