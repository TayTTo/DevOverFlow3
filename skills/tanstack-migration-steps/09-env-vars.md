# 09 — Environment variables

## Rules
| | Next.js | TanStack Start (Vite) |
|---|---|---|
| Server only | `process.env.X` | `process.env.X` (unchanged) |
| Exposed to browser | `NEXT_PUBLIC_X` | `VITE_X`, read with `import.meta.env.VITE_X` |
| Files | `.env`, `.env.local` | same |

⚠️ Anything prefixed `VITE_` is baked into the client bundle — never put secrets there.

## This project
| Variable | Where used | Action |
|---|---|---|
| `MONGODB_URI` | `lib/mongoose.ts` | keep |
| `AUTH_SECRET` | Auth.js | keep (generate: `npx auth secret` or `openssl rand -base64 32`) |
| `AUTH_GITHUB_ID` / `_SECRET` | `lib/auth.server.ts` | keep, now passed explicitly |
| `AUTH_GOOGLE_ID` / `_SECRET` | `lib/auth.server.ts` | keep, now passed explicitly |
| `NEXT_PUBLIC_API_BASE_URL` | `lib/api.ts` | rename → `API_BASE_URL` (only the server uses it) |

`lib/api.ts`:
```diff
- const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api";
+ const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000/api";
```
`lib/api.ts` is only called from `auth.server.ts` (server side), so it doesn't need
a `VITE_` variable. Later you can call the database directly there instead of
making HTTP requests to your own server.

## Production
`npm run build` → `node .output/server/index.mjs` reads `process.env` at runtime;
set the variables on the host. `VITE_*` values must exist at **build** time.

## Docs
- https://tanstack.com/start/latest/docs/framework/react/guide/environment-variables
- https://vite.dev/guide/env-and-mode
