# Agent Guidance

These instructions apply to this repository. Treat checked-in files as the source of truth, and verify claims against the current checkout before relying on them.

## Project Purpose and Current State

MSR MongoDB is intended to provide a MongoDB adapter for Migration Script Runner (MSR). The current repository is an initial scaffold; it contains no adapter implementation, package metadata, tests, CI workflows, or usage documentation. Do not infer that features, APIs, commands, supported runtimes, or release status exist until they are confirmed by checked-in implementation and configuration.

## Repository Map

- `README.md` describes the project's purpose and current development status.
- `LICENSE` contains the repository's license terms.
- `.agents/skills/` contains task-specific agent guidance. Before relying on a skill, check that its instructions apply to this repository and are supported by its current files.

As implementation and tooling are added, update this map from the checked-in repository. Do not copy paths, APIs, commands, or version details from another adapter without verifying that they exist here.

## Change Expectations

- Make the smallest change that satisfies the request.
- For behavior changes, add or update tests when a test setup exists, and update relevant user documentation when behavior or public usage changes.
- Do not claim test coverage, compatibility, CI behavior, security properties, or release facts without current evidence.
- Check before editing generated output; do not assume a build or generated-file workflow exists.

## Documentation

- Keep project purpose and development status in `README.md` accurate to the current checkout.
- Include installation, command, configuration, and API examples only after confirming them in the implementation and project configuration.
- Verify links and commands against checked-in paths or confirmed destinations.

## Git Workflow

- Work in this repository checkout and inspect `git status` before changing files.
- Run all `gh` commands only from this repository's root. Before each invocation, verify that `pwd` matches `git rev-parse --show-toplevel`; never run `gh` from another checkout or directory.
- Stage only files covered by the user's request, and review the staged diff before committing.
- Do not stage, commit, push, create or update pull requests, or mutate GitHub issues unless the user explicitly asks.

## Skills

Use an available skill when it matches the task. Since some skills in `.agents/skills/` may contain instructions copied from another adapter, verify repository-specific paths and procedures before applying them.
