# MSR: MongoDB

[![Coverage Status](https://coveralls.io/repos/github/migration-script-runner/msr-mongodb/badge.svg?branch=main)](https://coveralls.io/github/migration-script-runner/msr-mongodb?branch=main)

[💻 GitHub](https://github.com/migration-script-runner/msr-mongodb)

MSR MongoDB is the MongoDB adapter project for Migration Script Runner (MSR).

## Current state

The repository contains a first end-to-end MSR Core adapter path: a typed MongoDB config and connection handler, migration history collection, asynchronous `MongoRunner` factory, and CLI. The integration suite exercises successful API and CLI migrations, history persistence, failure behavior, redacted connection errors, and disposable database cleanup against standalone MongoDB services. It does not test replica sets, sharded clusters, transactions, backups, or concurrent runners. The npm package has not been published.

The owner-approved v1.0.0 server targets are MongoDB Server 8.0 and 9.0, with Node.js 22/24 runtime targets and MongoDB Node.js driver 7.10 as the package baseline. CI checks driver 7.9.1 and 7.10 connectivity; the local integration suite uses the locked 7.10 driver and exercises adapter behavior against standalone MongoDB services. See [Getting Started](docs/getting-started.md) for configuration, CLI and library usage, and [the support matrix](docs/v1.0.0-support-matrix.md) for compatibility and scope limits.

## License

MSR MongoDB is distributed under the [MIT License with Commons Clause and Attribution Requirements](LICENSE).

## Project policies

- [Contributing](CONTRIBUTING.md) — development setup and validation commands.
- [Security Policy](SECURITY.md) — current vulnerability reporting guidance.
- [Code of Conduct](CODE_OF_CONDUCT.md) — community standards and enforcement route.
