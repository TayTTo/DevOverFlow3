# 03 — Seeing remote updates without merging

## The idea
`git fetch` downloads new commits into `origin/<branch>` only. Your local branch and your
files stay as they are. Everything below just reads that downloaded copy.
(`git pull` = `fetch` + `merge`. Skip the merge and nothing local changes.)

## Commands
```bash
git fetch                                  # download; local branch untouched

git log --oneline HEAD..origin/main        # commits on remote you don't have
git log -p HEAD..origin/main               # same, with each commit's code changes
git diff HEAD...origin/main --stat         # which files they touched
git diff HEAD...origin/main                # the full combined change
git show origin/main:app/globals.css       # one file as it is on the remote
```

Swap `origin/main` for `@{u}` to mean "this branch's upstream".

## Look around the remote code itself
```bash
git switch --detach origin/main     # read-only visit, no branch is moved
git switch -                        # come back to where you were
```
Commit or stash your work before switching.

## Check it worked
`git status` says "behind by N commits" and `git log -1` still shows your own last commit.
That means nothing was merged.

## Lesson
- `fetch` + `log`/`diff`/`show` is look-only. Only `pull`, `merge` or `rebase` change your branch.
- `..` (two dots) lists commits. `...` (three dots) in `diff` shows only what the remote side changed.

## Docs
- https://git-scm.com/docs/git-fetch
- https://git-scm.com/docs/gitrevisions#_dotted_range_notations
