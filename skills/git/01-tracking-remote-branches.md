# 01 — Tracking a remote branch and seeing what changed on the remote

## The idea
Git keeps three versions of a branch apart:

| Name | Where it lives | Updated by |
|---|---|---|
| `migrate-to-tanstack-start` | your local branch | your commits, `pull`, `merge` |
| `origin/migrate-to-tanstack-start` | your local **copy** of the remote branch | `git fetch` only |
| the branch on GitHub | the real remote | `git push` (yours or a teammate's) |

**Tracking** (also called "upstream") links a local branch to one `origin/...` branch.
Once linked, plain `git pull` and `git push` know where to go, and `git status` tells you
when you're ahead or behind.

## Start tracking

```bash
# A remote branch you don't have locally yet → creates the local branch and tracks it
git switch migrate-to-tanstack-start          # git guesses origin/migrate-to-tanstack-start

# A local branch that already exists → link it
git branch -u origin/migrate-to-tanstack-start

# A new local branch you're pushing for the first time
git push -u origin my-branch
```

## See what's new on the remote

```bash
git fetch                 # download new commits; does NOT touch your files
git fetch --prune         # also drop origin/* branches that were deleted on GitHub

git status                # "Your branch is behind 'origin/...' by 2 commits"
git branch -vv            # every local branch, its upstream, [ahead N, behind M]
git branch -r             # every remote branch you know about

git log --oneline HEAD..@{u}   # commits on the remote you don't have yet
git log --oneline @{u}..HEAD   # your commits not pushed yet
git diff HEAD...@{u}           # the code those incoming commits change
```

`@{u}` is short for "this branch's upstream".

## Bring the updates in

```bash
git pull                  # fetch + merge the upstream into your branch
git pull --rebase         # fetch + put your unpushed commits on top (cleaner history)
```

Run `git fetch` and look at the log first. Then `pull` doesn't surprise you.

## Check it worked
`git branch -vv` shows `[origin/<branch>]` next to the branch. Right after a pull it shows
no `ahead`/`behind`.

## Lesson
- `fetch` is always safe: it only updates `origin/*`. `pull` is what changes your files.
- Use `git branch -vv` to see every branch's upstream and how far apart they are.

## Docs
- https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches
- https://git-scm.com/docs/git-fetch
- https://git-scm.com/docs/git-pull
