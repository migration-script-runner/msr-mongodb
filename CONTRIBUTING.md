# Contributing to MSR MongoDB

Thank you for your interest in contributing. Use GitHub Issues and pull requests for project work. Do not include personal contact details or secrets in public project content.

## Development setup

The package supports Node.js `^22.13.0` or `^24.0.0`, as declared in [`package.json`](package.json). From the repository root, install dependencies and run the available checks:

```bash
npm ci
npm test
npm run docs:check
```

`npm test` builds the TypeScript package, runs lint, unit tests, public type checks, and the package entrypoint test. `npm run docs:check` checks Markdown formatting. The current package and type tests do not connect to MongoDB. An isolated server test environment is planned in [issue #5](https://github.com/migration-script-runner/msr-mongodb/issues/5); no `test:integration` command is available yet.

Current checks do not need database credentials. Do not add credentials, connection strings, or production database access to tests. Any future MongoDB integration tests must use the isolated, disposable environment established for issue #5.

## Issues and pull requests

- Search existing issues before opening a new one. Describe the goal, relevant context, and steps to reproduce a problem without sharing secrets.
- Follow the target branch stated in the issue or by the maintainer. The repository default branch is `main`.
- Keep pull requests focused and summarize the changes and validation performed.
- For issue-related pull requests, link the issue through GitHub's Development relationship.
- Use a PR title and commit subject in the format `#<issue number>: <imperative title>` when the work is tied to an issue.
- Include relevant tests and documentation when the change affects behavior or contributor instructions.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). For vulnerability reporting, follow [SECURITY.md](SECURITY.md) and do not disclose details in a public issue or pull request.
