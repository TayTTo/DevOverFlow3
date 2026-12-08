# 01 — Install packages and configure Vite

## Goal
Vite + TanStack Start boots and serves a page. Next.js is still installed (removed in step 10).

## 1. Install
```bash
npm i @tanstack/react-start @tanstack/react-router
npm i -D vite @vitejs/plugin-react vite-tsconfig-paths @tailwindcss/vite
npm i -D @tanstack/react-router-devtools   # optional
```

## 2. `vite.config.ts` (project root)
```ts
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  server: { port: 3000 },          // keep 3000 so lib/api.ts URLs keep working
  plugins: [
    tsconfigPaths(),               // `@/...` imports
    tailwindcss(),                 // replaces postcss.config.mjs
    tanstackStart(),               // MUST come before viteReact()
    viteReact(),
  ],
});
```
`tanstackStart()` looks for routes in `src/routes` by default. Only routes,
`router.tsx` and the CSS move into `src/`; everything else stays at the root.

⚠️ Do not put this config in `next.config.ts` — Vite never reads it
(that was the 404 bug in lesson `tanstack-start-migration/01`).

## 3. `package.json`
```jsonc
{
  "type": "module",
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "start": "node .output/server/index.mjs",
    "format": "prettier --write \"{src,components,lib}/**/*.{ts,tsx,css}\""
  }
}
```
Make sure there is only **one** `"scripts"` key (the old branch had two — JSON
silently keeps the last one).

## 4. `tsconfig.json`
```jsonc
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "jsx": "react-jsx",            // was "preserve" (Next compiled JSX itself)
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "types": ["vite/client"],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules", ".output"]
}
```
Removed: the `next` plugin, `next-env.d.ts`, `.next/types`.

## 5. `.gitignore`
Add:
```
.output
.tanstack
.nitro
src/routeTree.gen.ts   # optional: some teams commit it
```

## Verify
`npm run dev` → no "plugin not found" errors. A 404 / "no routes" page is
expected until step 02.

## Docs
- Build from scratch: https://tanstack.com/start/latest/docs/framework/react/build-from-scratch
