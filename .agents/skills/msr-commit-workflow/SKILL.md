---
name: msr-commit-workflow
description: Use when preparing or creating a Git commit in MSR MongoDB. Covers author identity, scoped staging, commit messages, and repository checks.
---

# MSR MongoDB commit workflow

Follow the current `AGENTS.md` and `.husky/pre-commit` when they provide more specific or newer instructions.

## Before staging

- Confirm the MongoDB repository and task branch. Review `git status`, staged and unstaged diffs, and recent commit messages.
- Check `git config user.name` and `git config user.email`. Confirm they match the intended GitHub identity and recent repository commits. If unclear or mismatched, stop; do not silently change Git configuration.
- Stage only files covered by the request. Use `git add -A` only when asked to commit all changes. Preserve unrelated work and inspect the staged diff.
- Commit only after explicit authorization. A commit request does not authorize a push, PR, release publication, or issue closure.

## Commit message

Use the issue-numbered format:

```text
#<issue number>: <concise imperative title>

<body explaining what changed and why>
```

Determine the issue number from the current task or explicit context. Do not guess it. Do not add AI attribution or `Co-Authored-By` lines.

## Validate and finish

- Inspect the staged file list and run `git diff --cached --check`.
- Read `.husky/pre-commit`; let it run and fix failures instead of bypassing it. This repository's hook runs `npm run test:coverage:strict`, which builds and type-checks source/tests, runs lint and repository-script tests, runs unit/package and isolated MongoDB integration suites, and enforces 100% statements, branches, functions, and lines locally.
- The integration part requires Docker Compose and tests pinned standalone and single-node replica-set MongoDB Server 8.0 and 9.0 services. Replica-set runs cover per-migration commit/abort atomicity; they do not cover multi-member failover. The hook does not build a documentation site; `npm run docs:check` runs Markdown lint for the README and checked-in docs.
- After committing, verify the commit message and author and inspect `git status`. Report the commit hash and worktree state. Push only when separately authorized.
