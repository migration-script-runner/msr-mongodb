# MSR: MongoDB

[💻 GitHub](https://github.com/migration-script-runner/msr-mongodb)

MSR MongoDB is the MongoDB adapter project for Migration Script Runner (MSR).

## Development status

The repository now contains an npm/TypeScript package foundation and a Docker-based integration smoke-test environment for MongoDB Server 8.0 and 9.0. The adapter runner and migration behavior are still being developed; the smoke test validates only the disposable server connection and cleanup. No package release has been published.

The owner-approved v1.0.0 target databases are MongoDB Server 8.0 and 9.0, with Node.js 22/24 runtime targets. The package baseline remains MongoDB Node.js driver 7.10. CI also checks the lower compatibility endpoint 7.9.1 using a temporary install that does not change package metadata or the lockfile; this smoke check does not claim adapter behavior or a broader package support range. Run `npm run test:integration` for the isolated service smoke checks using the locked 7.10 baseline.

## License

MSR MongoDB is distributed under the [MIT License with Commons Clause and Attribution Requirements](LICENSE).

## Project policies

- [Contributing](CONTRIBUTING.md) — development setup and validation commands.
- [Security Policy](SECURITY.md) — current vulnerability reporting guidance.
- [Code of Conduct](CODE_OF_CONDUCT.md) — community standards and enforcement route.
