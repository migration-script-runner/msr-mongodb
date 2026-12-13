---
name: msr-docs-maintenance
description: Use when changing MSR MongoDB user or contributor documentation and coordinating updates across README.md and the checked-in docs.
---

# MSR MongoDB documentation maintenance

Use this skill to locate the right documentation, keep it aligned with the adapter, and verify checked-in Markdown. Follow [AGENTS.md](../../../AGENTS.md) and make only the documentation changes relevant to the request.

## Documentation map

- `README.md` is the repository landing page. Keep its package status, MongoDB Server/driver/Node matrix, and links aligned with current code and release status.
- `docs/getting-started.md` covers installation, connection configuration, CLI and library usage, and current adapter limits.
- `docs/README.md` is the user-documentation index; `docs/writing-migrations.md` describes migration behavior and the transaction operation allowlist; `docs/api-reference.md` documents public exports and lifecycle.
- `docs/v1.0.0-support-matrix.md` records owner-approved targets, tested behavior, and deferred topology/transaction/backup capabilities.
- `CHANGELOG.md` records merged v1.0.0 scope as unreleased until publication.
- `CONTRIBUTING.md` documents development setup, scripts, the isolated MongoDB services, and local coverage gate.
- `SECURITY.md` describes the current reporting limitation. Do not direct vulnerability details to a public issue.
- There is no generated documentation site/build in the current package. Do not claim a docs build or published site exists unless tooling is added and verified.

## Choose affected pages

First identify the user or maintainer action changed, then update the pages that explain that action. For example:

- Configuration or connection changes: check Getting Started, CLI/library examples, and the support matrix.
- CLI or public API changes: update examples against current package exports and commands.
- Runtime, driver, or server support changes: keep README and support matrix dimensions distinct and evidence-backed.
- Workflow changes: update CONTRIBUTING when contributor commands or checks change; avoid presenting internal automation as a product feature.
- Release work: coordinate with issue #10 and the release/changelog skill. Do not invent history or upgrade guides.

Do not edit every page in the map by default. Preserve accurate content and update only pages whose instructions or links are affected.

## Verify content and links

- Check implementation, public types, package scripts, workflow triggers, issue scope, and merged state before making claims.
- Keep examples aligned with actual exports, option names, and configuration precedence. Never claim replica-set, sharded, transaction, backup, or locking support unless verified and approved.
- `npm run docs:check` runs Markdown lint for `README.md`, `AGENTS.md`, contributor/security/community policy files, and `docs/**/*.md`. It does not build a docs site or validate links.
- Run `npx markdownlint-cli2 <changed-markdown-file>` for changed Markdown outside those configured paths. Verify changed local and external links directly; report any that could not be checked.
- No `docs:build` script or generated site is configured in the current package. Do not run or document one unless the repository adds it.
- Run `git diff --check`. Run code tests only when implementation or test behavior also changes or the user asks for them.
