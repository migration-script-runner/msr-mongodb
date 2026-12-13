# Changelog

All notable user-facing changes to MSR MongoDB are recorded here. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/) and this project adheres to Semantic Versioning.

## [Unreleased]

### Added

- Initial MSR Core adapter for MongoDB, with typed configuration, a public runner, migration history, and a CLI.
- Optional per-migration transactions on replica sets. The adapter uses one session for supported migration operations and the matching history write.
- User guides for installation from a checkout, CLI and library setup, public APIs, and writing migrations.
- Compatibility and operational boundaries are documented in the [v1.0.0 support matrix](docs/v1.0.0-support-matrix.md), including the Server 8.0/9.0 targets and topology-specific behavior.
