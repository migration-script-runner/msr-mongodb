# MSR: MongoDB

[💻 GitHub](https://github.com/migration-script-runner/msr-mongodb)

MSR MongoDB is the MongoDB adapter project for Migration Script Runner (MSR).

## Development status

The repository now contains the initial npm package and TypeScript toolchain foundation. The MongoDB adapter implementation, user-facing installation and usage guidance, and isolated MongoDB integration environment are still being developed. The package foundation does not yet expose MongoDB migration behavior, and no release has been published.

The owner-approved v1.0.0 target databases are MongoDB Server 8.0 and 9.0. Separately, the package baseline is the official MongoDB Node.js driver 7.10, with driver 7.6–7.10 as the compatibility-check range and Node.js 22/24 as runtime targets. The planned integration matrix has not yet been run against either server version.

## License

MSR MongoDB is distributed under the [MIT License with Commons Clause and Attribution Requirements](LICENSE).

## Project policies

- [Contributing](CONTRIBUTING.md) — development setup and validation commands.
- [Security Policy](SECURITY.md) — current vulnerability reporting guidance.
- [Code of Conduct](CODE_OF_CONDUCT.md) — community standards and enforcement route.
