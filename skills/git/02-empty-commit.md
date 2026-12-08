# 02 — Making an empty commit

## What it is
A commit with no file changes, only a message. Git refuses these by default
("nothing to commit"), so you have to ask for one.

## Command
```bash
git commit --allow-empty -m "Trigger CI"
git push
```

## When it's useful
- Re-run CI or a deploy without changing any code.
- Start a new branch or PR with a first commit so it can be opened on GitHub.
- Mark a point in history (for example "Start TanStack migration").

## Check it worked
```bash
git log --stat -1      # shows the message but no file list
```

## Lesson
- `--allow-empty` only skips the "nothing changed" check. Files you've staged still go into the commit.
  Run `git status` first if you want it truly empty.
- To redo the last commit's message without adding anything, use `git commit --amend` instead.

## Docs
- https://git-scm.com/docs/git-commit#Documentation/git-commit.txt---allow-empty
