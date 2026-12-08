# 10 — Remove Next.js and final check

## 1. Nothing imports Next anymore
```bash
grep -rnE "from ['\"](next|next/.*|next-auth.*)['\"]" --include=*.ts --include=*.tsx . --exclude-dir=node_modules
```
Must be empty. (`next-themes` is fine — it isn't Next.js.)

## 2. Uninstall
```bash
npm rm next next-auth eslint-config-standard
npm rm -D @tailwindcss/postcss postcss
npm i   # refresh lockfile
```
If `next` still shows in `npm ls next`, some package depends on it — find out
which before forcing anything.

## 3. Delete leftovers
```bash
git rm next.config.ts postcss.config.mjs middleware.ts auth.ts
git mv app/database.ts lib/tickets-data.ts   # mock tickets used by /api/tickets — update its imports
git rm -r app/
rm -rf .next next-env.d.ts
```
Also check `components/search/hello.tsx` — delete if unused.

## 4. Known pre-existing bugs to fix
- `components/forms/AuthForm.tsx` imports `@/hooks/use-toast`, which doesn't exist.
- `AuthForm.tsx` `handleSubmit` contains the `return (<Form>...)` — the JSX is
  inside the submit handler, so the component renders nothing. Move the `return`
  out to the component body.
- `app/api/users/route.ts` → `sucess` typo (step 05).
- Credentials password checked on User instead of Account (step 07).
- Sign-up transaction never commits (step 06).

## 5. Update tooling
- `components.json` (shadcn): set `"rsc": false`, `"tailwind.css": "src/globals.css"`.
- `README.md`: new scripts.
- `.github/copilot-instructions.md`, `CLAUDE.md`: mention TanStack Start instead of Next.
- Re-index Repowise: `repowise init --yes --no-prose`.

## 6. Final checklist
- [ ] `npm run dev` — no errors in terminal or browser console
- [ ] `npm run build && npm start` — production server works on :3000
- [ ] `npx tsc --noEmit` — no type errors
- [ ] All pages from step 03 render with the right layout
- [ ] Dark/light toggle works, no hydration warning
- [ ] Fonts: Inter body, Space Grotesk headings
- [ ] Search box + filter update the URL (step 04)
- [ ] MDX editor loads on `/ask-question`
- [ ] `/api/*` endpoints match old responses (step 05)
- [ ] GitHub, Google, credentials login + sign-out (step 07)
- [ ] Guards redirect correctly (step 08)

## 7. Ship
```bash
git add -A
git commit -m "Migrate from Next.js to TanStack Start"
git push -u origin HEAD
```
