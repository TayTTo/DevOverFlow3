# 04 — Committing when something blocks the commit because of errors

## Symptom
You run `git commit` (or press Commit in VS Code) and it refuses because the
code has TypeScript or ESLint errors.

## Cause: Vite is not the thing blocking you
Vite only runs when you start `npm run dev` or `npm run build`. It never takes
part in `git commit`. When a commit gets blocked, it's one of these:

| Blocker | How to recognise it |
|---|---|
| A **pre-commit hook** (husky, lint-staged, lefthook, simple-git-hooks) | Terminal output shows `husky > pre-commit`, `lint-staged`, `eslint`, or `tsc` running, then `hook exited with code 1` |
| A **commit-msg hook** (commitlint) | The error is about the message format, e.g. `subject may not be empty` |
| **Vite+ hook** (`.vite-hooks/pre-commit` runs `vp staged`) | Output ends with `VITE+ - pre-commit script failed (code 1)` |
| **VS Code's diagnostics check** | A dialog in VS Code says the files have errors, with a **Commit Anyway** button |

On the `migrate-to-tanstack-start` branch there *is* a pre-commit hook.
`npm install` runs `"prepare": "vp config"`, which points git's hooks at
`.vite-hooks/`. Then `.vite-hooks/pre-commit` runs `vp staged`, which lints,
type-checks and formats your staged files, and stops the commit if anything
fails.

## Fix

### 1. Skip the git hooks for one commit
```bash
git commit --no-verify -m "WIP: half-done sign-up form"
# short form
git commit -n -m "WIP"
```
`--no-verify` skips the `pre-commit` and `commit-msg` hooks for this commit only.
Pushing has its own hook, and the same flag skips it: `git push --no-verify`.

You can also turn husky off for one command:
```bash
HUSKY=0 git commit -m "WIP"
```

### 1b. Turn the Vite+ hook off for a while
Edit `.vite-hooks/pre-commit` so it exits before running `vp staged`:
```sh
exit 0        # TEMP: hook disabled, remove this line to turn it back on
vp staged
```
Keep this edit out of your commits: `git restore .vite-hooks/pre-commit` puts the
file back. You can also stop git using the folder:
`git config --unset core.hooksPath`. Running `npm install` runs `vp config`
again and turns the hook back on.

### 2. VS Code is blocking the commit
- Click **Commit Anyway** in the dialog, **or**
- Turn the check off in Settings with `git.diagnosticsCommitHook.enabled` set to `false`, **or**
- Commit from the terminal instead. The VS Code check doesn't apply there.

## Real example from this project: TS2786
```
× typescript(TS2786): 'AuthForm' cannot be used as a JSX component.
VITE+ - pre-commit script failed (code 1)
```
TS2786 means the thing you used as `<AuthForm />` doesn't return JSX. In
`components/forms/AuthForm.tsx` the `return ( <Form>... )` sat **inside**
`handleSubmit`, because the `}` that closes `handleSubmit` was missing. So
`AuthForm` itself returned nothing (`void`). The fix is to close `handleSubmit`
before the `buttonText` line and delete the extra `}` at the end:

```tsx
  const handleSubmit: SubmitHandler<T> = async (data) => {
    const result = (await onSubmit(data)) as ActionResponse
    if (result?.success) router.push(ROUTES.HOME)
  }                                   // <- close it here

  const buttonText = formType === "SIGN_IN" ? "Sign in" : "Sign up"
  return ( <Form {...form}> ... </Form> )
}
export default AuthForm
```

## Check it worked
```bash
git log --oneline -1    # your commit is at the top
```

## Lesson
- Skipping the check doesn't fix the errors. CI (`npm run build`, lint) will
  still fail on them later. Treat a skipped commit as WIP and fix the errors soon.
- Don't make `--no-verify` a habit. If a hook keeps getting in the way, make it
  faster or narrower, for example lint-staged so it only checks staged files.

## Docs
- git commit `--no-verify`: https://git-scm.com/docs/git-commit#Documentation/git-commit.txt---no-verify
- Git hooks: https://git-scm.com/docs/githooks
- Husky (skipping hooks): https://typicode.github.io/husky/how-to.html#skipping-git-hooks
