---
name: msr-release-changelog
description: Use when updating the MSR MongoDB changelog, user documentation, or any justified version-upgrade guide.
---

# MSR MongoDB changelog and release documentation

Follow [AGENTS.md](../../../AGENTS.md) and MongoDB issue [#10](https://github.com/migration-script-runner/msr-mongodb/issues/10), which owns the v1.0.0 user-documentation and changelog work.

## Scope and accuracy

- Verify package version, published status, merged changes, and target milestone before editing release text.
- The root `CHANGELOG.md` records the unreleased v1.0.0 scope. No version-migration guide is present; do not assume `docs/version-migration/` exists or create an upgrade guide by default.
- Follow [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/): keep `## [Unreleased]` at the top and use its change categories. Before a release tag exists, do not add a version/date heading or comparison links.
- Record curated user-visible changes traceable to merged behavior and public docs. Leave repository maintenance history (CI, internal scripts, agent guidance, and contributor policies) out of release notes; link the support matrix for detailed compatibility and operational boundaries.
- Do not invent dates, breaking changes, compatibility claims, or issue references.
- Keep the changelog as root release history. Do not describe an unpublished package or draft release as published.
- Create an upgrade guide only if there is a real pre-release API contract and users who need to upgrade from it, as issue #10 specifies.

## Documentation navigation

- Current user docs include `README.md`, `docs/README.md`, `docs/getting-started.md`, `docs/writing-migrations.md`, `docs/api-reference.md`, and `docs/v1.0.0-support-matrix.md`. Align links and examples with files actually present.
- Update navigation when pages are added, moved, or removed. Use relative links for repository docs and verify their targets exist.
- Keep MongoDB-specific semantics and standalone-only integration evidence distinct from untested replica-set/sharded behavior. Do not transfer claims from other adapters.

## Verify

- Run `npm run docs:check` for configured Markdown lint, plus `npx markdownlint-cli2 <changed-markdown-file>` when a changed file is outside that script's paths.
- Verify changed internal and external links directly; the configured docs check is not a link checker and there is no docs-site build script in the current package.
- Run `git diff --check` and inspect the final diff. Do not stage, commit, or push unless explicitly authorized.
