---
name: msr-github-release-notes
description: Use when drafting or revising MSR MongoDB GitHub Release titles and notes from verified release scope.
---

# MSR MongoDB GitHub release notes

Use this skill only when asked to prepare user-facing release text. Follow [AGENTS.md](../../../AGENTS.md) and the current MongoDB release scope.

## Establish release scope

- Review the milestone, its issues and merged PRs, the previous published tag, `package.json`, and actual release state.
- Include only merged and verified work. Link user-visible changes to MongoDB issues and confirm them against source, tests, and documentation.
- Keep changelog and user-documentation work coordinated with [issue #10](https://github.com/migration-script-runner/msr-mongodb/issues/10) and [the MongoDB changelog skill](../msr-release-changelog/SKILL.md).
- The package is not published in the current repository state. Verify again before including installation commands or describing a release as available.

## Write the notes

- Use a descriptive version title and a short overview of user-visible benefits.
- Group features, fixes, and breaking changes by adapter capability. Explain practical impact without implying unsupported MongoDB topologies or behavior.
- Link each change to its issue near the relevant text; do not add contributor or related-release sections unless asked.
- Include MongoDB Server, Node.js, and driver compatibility details only when confirmed by current release evidence.

Preparing notes does not authorize creating a tag, publishing a package, or publishing a GitHub Release. Do those only when explicitly requested.
