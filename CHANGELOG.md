# Changelog

Changes for MSR MongoDB are recorded here. The package manifest is at `1.0.0`, but this first release has not yet been published to npm.

## [1.0.0] - Unreleased

This is the first documented package release; no earlier published MSR MongoDB version or user upgrade path is established.

### Added

- A TypeScript MSR Core adapter with typed MongoDB configuration, public runner/options exports, migration history, and a CLI.
- Successful and failed migration handling, repeat-run history checks, an isolated standalone and single-node replica-set integration harness, and a strict local 100% coverage gate.
- Optional `PER_MIGRATION` transactions on replica sets. One adapter-managed `ClientSession` covers supported migration collection operations and the matching history write; failure aborts both.
- GitHub Actions for the Node.js and MongoDB compatibility checks, production dependency audit, Markdown checks, pull request title validation, coverage reporting, and tag-triggered npm provenance publishing.
- Contributor, security, community, and repository issue/PR guidance.

### Compatibility and operational limits

- Owner-approved MongoDB Server targets are `8.0` and `9.0`; supported Node.js majors are `22` and `24`; the package baseline is MongoDB Node.js driver `7.10`.
- CI connection smoke checks cover driver `7.9.1` and `7.10.0` against Server `8.0` and `9.0` on Node.js `22` and `24`. These smoke checks are distinct from adapter integration behavior.
- Adapter integration tests cover standalone and single-node replica-set services on Server `8.0` and `9.0` using the locked driver baseline. They do not establish multi-member failover or sharded support.
- `PER_MIGRATION` requires a replica set and supports only the collection CRUD allowlist documented in [Writing migrations](docs/writing-migrations.md). Requests on standalone servers fail before migration scripts execute.
- Use an operator-managed backup before migrating and run one migration runner per database. Adapter-managed backup/restore, distributed locking, sharded clusters, and whole-migration automatic retries are outside v1.0.0 support.
