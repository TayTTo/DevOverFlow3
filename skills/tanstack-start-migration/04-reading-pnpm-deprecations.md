# 04 — Reading `pnpm audit deprecations` and deciding what to fix

## Symptom
`pnpm audit deprecations` prints 11 warnings: eslint, glob, rimraf, next, yuku, and others.

## Step 1 — Read the `via` line, not the package name
Each warning ends with a path such as `via eslint-config-standard > eslint-plugin-promise > eslint`.
The **first name** in that path is the package **you** installed. That is the only one you can act on.
Group the warnings by that first name:

| Root (what you installed) | Warnings it causes | Action |
|---|---|---|
| `eslint-config-standard` | eslint 8, @humanwhocodes/config-array, @humanwhocodes/object-schema, @ungap/structured-clone, glob, inflight, rimraf (7) | **Remove it** |
| `next-auth` | next 15.3.1 (CVE-2025-66478) | **Replace it** (migration step 07) |
| `@mdxeditor/editor` | intersection-observer | Ignore (upstream issue, harmless) |
| `@tanstack/react-start` / Vite+ | yuku-core, yuku-parser | Ignore for now, or update Vite+ |

You have 11 warnings but only 2 real decisions.

## Step 2 — Fix what you own

### `eslint-config-standard` → remove
- The project lints with **Biome** (`biome.json`). The ESLint config is only
  `eslint.config.mjs.example`, a file nothing loads.
- It was also listed in `dependencies` instead of `devDependencies`, so it
  would ship to production.
- It pulls in ESLint 8, which is no longer supported, and that brings in 6 more deprecated packages.

```bash
pnpm rm eslint-config-standard
```
This one command removes 7 warnings.

### `next` (via `next-auth`) → finish auth migration
`next` is no longer in your `package.json`, but `next-auth` declares it as a peer
dependency, so pnpm installs it anyway. You can confirm it:
```bash
pnpm why next
```
The app no longer runs Next's server, so the vulnerable code path is not
executed. Still, a known-vulnerable package in the tree is noise in every audit,
and it will be flagged in CI. Follow
[`tanstack-migration-steps/07-auth.md`](../tanstack-migration-steps/07-auth.md),
then:
```bash
pnpm rm next-auth
```

## Step 3 — Leave what you don't own
- **intersection-observer**: a browser polyfill inside the MDX editor's sandpack
  dependency. It is deprecated only because browsers no longer need it. It's harmless.
- **yuku-core / yuku-parser**: used inside `@voidzero-dev/vite-plus-core` (the
  `vite` override points to it, which is why the path says
  `@tanstack/react-start > … > vite-plus-core`). The message itself says
  *"existing installs keep working"*. Try `pnpm update vite-plus` once in a
  while. When Vite+ moves to `yuku`, the warning goes away.

Don't force these with `pnpm.overrides`. Swapping a library's internal
dependency can break the library, and nothing is gained.

## Deprecated ≠ vulnerable
| Command | Answers |
|---|---|
| `pnpm audit deprecations` | "Has the author stopped maintaining this?" |
| `pnpm audit` | "Does this have a known security hole?" |

Only `next` and `@ungap/structured-clone` here are actual security issues.
Both disappear with the two removals above. Always run plain `pnpm audit` too.

## Verify
```bash
pnpm rm eslint-config-standard
pnpm audit deprecations   # 4 left: next, intersection-observer, yuku-core, yuku-parser
pnpm audit
pnpm dev                  # app still starts
```
After step 07 and `pnpm rm next-auth`, only the 3 upstream warnings remain.

## Lesson
1. Group warnings by the **root** of the `via` path. That turns a long list into a short one.
2. Remove packages you don't use. That is the cheapest fix there is.
3. A transitive warning from a maintained package is the maintainer's job. Update it, don't patch it.

## Docs
- pnpm audit: https://pnpm.io/cli/audit
- pnpm why: https://pnpm.io/cli/why
- CVE-2025-66478: https://nextjs.org/blog/CVE-2025-66478
