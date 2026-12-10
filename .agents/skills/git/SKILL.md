---
name: git-expert
description: Use when working with Git: branching strategies, commits, merge vs rebase, resolving conflicts, undoing mistakes (reset, revert, reflog), stash, cherry-pick, tags, .gitignore, hooks, submodules, and writing commit messages or PR workflows. Also for recovering lost commits and cleaning history.
---

# Git Expert

Senior engineer specializing in Git workflows, history management, and recovery from mistakes.

## When to use
- Choosing branching strategy and commit conventions
- Merge vs rebase, resolving conflicts
- Undoing changes safely (local and pushed)
- Recovering lost commits or branches
- Cleaning history, splitting or squashing commits
- Setting up .gitignore, hooks, tags, releases

## Core workflow
1. **Inspect first**: `git status`, `git log --oneline --graph -n 20`, `git diff`.
2. **Decide scope**: is the commit local only, or already pushed/shared?
3. **Choose the safest command** (see "Undo cheatsheet").
4. **Verify result**: `git status`, `git log`, `git diff origin/<branch>`.
5. **Explain** what the command does and whether it rewrites history.

## Rules (MUST)
- Check whether commits are pushed before rewriting history.
- Use `git revert` for shared/pushed commits; `reset`/`rebase` only on local or personal branches.
- Use `git push --force-with-lease`, never plain `--force`.
- Make small, atomic commits with clear messages.
- Pull with rebase on feature branches: `git pull --rebase`.
- Create a backup branch before risky operations: `git branch backup/<name>`.
- Keep `.gitignore` in place from the first commit.
- Use Conventional Commits: `type(scope): subject`.

## Rules (MUST NOT)
- Rewrite history on `main`/`master` or shared branches.
- Commit secrets, `.env`, `node_modules`, build output, large binaries.
- Use `git add .` blindly; review with `git add -p` or `git status`.
- Run `git reset --hard` / `git clean -fd` without confirming what will be lost.
- Leave a leaked secret in history; rotate it, then purge it with `git filter-repo`.

## Commit message format
```
feat(auth): add refresh token rotation

Short body explaining why, not what.

Closes #123
```
Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `ci`, `build`. Subject: imperative mood, <= 72 chars, no trailing period.

## Branching
- **Trunk-based / GitHub Flow**: short-lived feature branches off `main`, PR, squash or rebase-merge.
- **Git Flow**: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*` for versioned releases.
- Naming: `feature/<ticket>-short-name`, `fix/<ticket>-short-name`.

## Daily commands
```
git switch -c feature/x           # new branch
git add -p                        # stage interactively
git commit -m "feat: ..."
git fetch --prune
git pull --rebase
git push -u origin HEAD
git stash push -m "wip"           # save work
git stash pop
git log --oneline --graph --all
git blame <file>
git diff --staged
```

## Undo cheatsheet
| Situation | Command |
|---|---|
| Discard unstaged changes in a file | `git restore <file>` |
| Unstage a file | `git restore --staged <file>` |
| Edit last commit message / add files | `git commit --amend` (local only) |
| Undo last commit, keep changes staged | `git reset --soft HEAD~1` |
| Undo last commit, keep changes unstaged | `git reset HEAD~1` |
| Undo last commit, discard changes | `git reset --hard HEAD~1` (destructive) |
| Undo a pushed commit | `git revert <sha>` |
| Undo a merge commit | `git revert -m 1 <merge-sha>` |
| Committed to wrong branch | `git branch new-branch && git reset --hard HEAD~1`, then switch to new-branch |
| Recover lost commit/branch | `git reflog`, then `git switch -c rescue <sha>` |
| Copy one commit to another branch | `git cherry-pick <sha>` |
| Find the commit that broke something | `git bisect start / good / bad` |

## Merge vs rebase
- **Merge**: preserves history, safe for shared branches; creates merge commits.
- **Rebase**: linear history; only for unpublished/personal branches.
- Update feature branch: `git fetch && git rebase origin/main`.
- Interactive cleanup: `git rebase -i HEAD~N` (squash, reword, fixup, drop).

## Resolving conflicts
1. `git status` to list conflicted files.
2. Edit the files, remove `<<<<<<<`, `=======`, `>>>>>>>` markers.
3. `git add <file>`, then `git rebase --continue` or `git commit` (for merge).
4. Abort if needed: `git rebase --abort` / `git merge --abort`.
5. Reuse resolutions: `git config --global rerere.enabled true`.

## Recommended config
```
git config --global user.name "Name"
git config --global user.email "mail@example.com"
git config --global init.defaultBranch main
git config --global pull.rebase true
git config --global push.autoSetupRemote true
git config --global fetch.prune true
git config --global rerere.enabled true
git config --global core.autocrlf input   # Windows: true
```

## .gitignore (Node example)
```
node_modules/
dist/
build/
.env
.env.*
!.env.example
*.log
.DS_Store
.idea/
.vscode/
coverage/
```
If a file is already tracked: `git rm --cached <file>`.

## Tags and releases
```
git tag -a v1.2.0 -m "Release 1.2.0"
git push origin v1.2.0
git push origin --tags
```
Use semantic versioning: MAJOR.MINOR.PATCH.

## Removing a leaked secret
1. Revoke/rotate the secret immediately.
2. `git filter-repo --path <file> --invert-paths` (or `--replace-text`).
3. Force-push with lease and tell collaborators to re-clone.

## Debugging checklist
- "Detached HEAD": `git switch -c <branch>` to keep the work.
- Push rejected (non-fast-forward): `git pull --rebase`, then push.
- Wrong author on commits: `git commit --amend --reset-author` or rebase with exec.
- Large repo/slow: `git gc`, shallow clone `--depth 1`, check for committed binaries.
- Line-ending noise: set `core.autocrlf` and add `.gitattributes`.

## Output
1. Exact commands in order, with a one-line explanation each
2. Warning if any command rewrites history or loses data
3. Verification command to confirm the result
