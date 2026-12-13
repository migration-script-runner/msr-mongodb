# MSR: MongoDB

[![Coverage Status](https://coveralls.io/repos/github/migration-script-runner/msr-mongodb/badge.svg?branch=main)](https://coveralls.io/github/migration-script-runner/msr-mongodb?branch=main)

[💻 GitHub](https://github.com/migration-script-runner/msr-mongodb)

MSR MongoDB is the MongoDB adapter project for Migration Script Runner (MSR).

## Current state

The repository contains an MSR Core adapter for MongoDB with typed configuration, migration history, an asynchronous `MongoRunner` factory, and CLI. Optional `PER_MIGRATION` transactions are supported on replica sets: migration writes and the matching history record use one adapter-managed session and commit or abort together. Transactional migrations are limited to allowlisted collection CRUD operations; unsupported driver operations fail before reaching MongoDB. Standalone deployments remain non-transactional; sharded clusters, automatic backup/restore, distributed locking, and concurrent runners are unsupported. The npm package has not been published.

The owner-approved v1.0.0 server targets are MongoDB Server 8.0 and 9.0, with Node.js 22/24 runtime targets and MongoDB Node.js driver 7.10 as the package baseline. CI checks driver 7.9.1 and 7.10 connectivity. Integration tests exercise standalone and single-node replica-set deployments on Server 8.0/9.0 with the locked driver 7.10; these tests do not establish sharded-cluster support. See [Getting Started](docs/getting-started.md) for configuration, CLI and library usage, and [the support matrix](docs/v1.0.0-support-matrix.md) for compatibility and scope limits.

## Installation

The `1.0.0` package is not published to npm yet, so it cannot currently be installed from the registry. To build the checkout for local development:

```sh
git clone https://github.com/migration-script-runner/msr-mongodb.git
cd msr-mongodb
npm ci
npm run build
```

## Documentation

- [Documentation index](docs/README.md) — user guides and API reference.
- [Getting Started](docs/getting-started.md) — configuration and CLI/library usage.
- [Writing migrations](docs/writing-migrations.md) — file format, ordering, and transaction limits.
- [API reference](docs/api-reference.md) — package exports and lifecycle.
- [Support matrix](docs/v1.0.0-support-matrix.md) — tested targets and operational boundaries.
- [Changelog](CHANGELOG.md) — verified v1.0.0 scope.

## License

MSR MongoDB is distributed under the [MIT License with Commons Clause and Attribution Requirements](LICENSE).

## Project policies

- [Contributing](CONTRIBUTING.md) — development setup and validation commands.
- [Security Policy](SECURITY.md) — current vulnerability reporting guidance.
- [Code of Conduct](CODE_OF_CONDUCT.md) — community standards and enforcement route.
