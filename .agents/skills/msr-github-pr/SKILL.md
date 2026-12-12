---
name: msr-github-pr
description: Use when inspecting or updating MSR MongoDB issues and task pull requests, including labels, milestones, assignees, and Development links.
---

# MSR MongoDB GitHub issue and pull request workflow

Follow [AGENTS.md](../../../AGENTS.md). Use the helper for task PR creation and metadata synchronization after confirming that the current repository state and issue plan match the request.

## Before running the helper

1. Work from this MongoDB checkout's root. Before every direct `gh` invocation, verify that `pwd` equals `git rev-parse --show-toplevel`. Never run GitHub CLI from another checkout or directory.
2. Read the issue and relevant comments; verify its state, assignee, labels, milestone, target branch, related tasks, and existing PRs.
3. Confirm GitHub CLI authentication from the repository root with `gh auth status --hostname github.com`; do not print or paste tokens.
4. Ensure the task branch is pushed, the checkout is clean, and local HEAD matches `origin/<head branch>`.
5. Prepare a PR body file with summary and actual validation. Do not add a closing keyword or repeat the issue number in the body; the helper creates and verifies the issue's GitHub **Development** relationship.

## Create or update a task PR

Only run after explicit authorization to create or update the PR:

```bash
node .agents/skills/msr-github-pr/scripts/manage-pr.mjs \
  --issue <issue-number> \
  --base <approved-target-branch> \
  --title "#<issue-number>: <imperative title>" \
  --body-file <path-to-body>
```

The helper requires the current repository root, checks that `package.json` identifies `migration-script-runner/msr-mongodb`, and verifies `gh repo view` reports that same repository. It rejects a mismatched root or repository, a dirty or unpushed branch, duplicate/closed PRs for the branch, and an unverified base. New PRs are drafts. The helper copies the issue's assignee, labels, and milestone, links the issue through GitHub's Development relationship, and verifies the resulting metadata.

The helper does not merge or close issues. Keep PRs open and draft unless the user directs otherwise. Do not use `Closes #<issue>` in a task PR description.
