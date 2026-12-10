# MSR: MongoDB

[💻 GitHub](https://github.com/migration-script-runner/msr-mongodb)

MSR MongoDB is the MongoDB adapter project for Migration Script Runner (MSR).

## Development status

The repository now contains an npm/TypeScript package foundation and a Docker-based integration smoke-test environment for MongoDB Server 8.0 and 9.0. The adapter runner and migration behavior are still being developed; the smoke test validates only the disposable server connection and cleanup. No package release has been published.

The owner-approved v1.0.0 target databases are MongoDB Server 8.0 and 9.0. Separately, the package baseline is the official MongoDB Node.js driver 7.10, with driver 7.6–7.10 as the compatibility-check range and Node.js 22/24 as runtime targets. Run `npm run test:integration` for the isolated service smoke checks; these do not claim migration behavior or full driver-range coverage.

## License

MSR MongoDB is distributed under the [MIT License with Commons Clause and Attribution Requirements](LICENSE).

## Project policies

- [Contributing](CONTRIBUTING.md) — development setup and validation commands.
- [Security Policy](SECURITY.md) — current vulnerability reporting guidance.
- [Code of Conduct](CODE_OF_CONDUCT.md) — community standards and enforcement route.
