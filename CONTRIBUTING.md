# Contributing to MSR MongoDB

Thank you for your interest in contributing. Use GitHub Issues and pull requests for project work. Do not include personal contact details or secrets in public project content.

## Development setup

The package supports Node.js `^22.13.0` or `^24.0.0`, as declared in [`package.json`](package.json). Install dependencies from the repository root:

```bash
npm ci
```

Run the full test suite and Markdown check:

```bash
npm test
npm run docs:check
```

`npm test` builds and type-checks the package and TypeScript tests, runs lint and isolated JavaScript repository-script tests, then runs unit/package and integration suites. The integration suites require Docker Compose and use only the dedicated loopback MongoDB services described below. `npm run test:unit` runs the TypeScript Mocha/Chai unit and built-package suites without Docker. `npm run typecheck` checks source, tests, and public exports. `npm run test:scripts` runs the isolated JavaScript repository-script tests with Node's built-in test runner. `npm run docs:check` checks Markdown formatting.

## MongoDB integration smoke tests

The integration environment uses Docker Compose and Docker Official MongoDB images pinned to Server `8.0.40` and `9.0.9`, matching the owner-approved Server `8.0` and `9.0` target lines. It provides standalone and single-node replica-set profiles. Services bind to `127.0.0.1:27018`, use no credentials or persistent volume, and are removed after an automated test run.

Run both disposable service checks, or one target line:

```bash
npm run test:integration
npm run test:integration:8.0
npm run test:integration:9.0
npm run test:integration:replica-set:8.0
npm run test:integration:replica-set:9.0
```

The runner starts the selected Compose service, waits for its health check, runs TypeScript Mocha/Chai integration tests with unique databases and collections, prints service logs on failure, then drops test data and removes the container. Standalone runs verify API/CLI migrations and partial-failure behavior; replica-set runs additionally verify transaction commit, abort, history atomicity, and standalone fast-fail. Tests use a single-node replica set and do not verify multi-member failover. The same npm commands can be used by CI; workflow configuration is tracked separately.

For manual diagnosis, start one service, run the smoke test against it, inspect its logs if needed, and stop it:

```bash
npm run test:integration:service:8.0
npm run test:integration:run -- 8.0
docker compose -f docker-compose.integration.yml --profile mongo8 logs mongo8
npm run test:integration:service:stop
```

Use the corresponding `9.0` service and version argument to inspect that server line. Stop a manually started service before switching versions.

The runner supplies only `MSR_MONGODB_TEST_URI=mongodb://127.0.0.1:27018` (or the explicitly permitted `directConnection=true` option for a replica-set test) and the selected expected Server version/topology. The harness does not read `MONGODB_URI`, `.env` files, or production credentials, and refuses non-loopback targets, credentials, a different port, URI database paths, or unapproved URI options before connecting. Do not add production access or credentials to these tests.

The [Docker Official MongoDB image](https://hub.docker.com/_/mongo) and [MongoDB Docker installation guide](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-community-with-docker/) describe the service image used here.

## Coverage and local quality gate

Run `npm run test:coverage` to report statement, branch, function, and line coverage across unit, package, and isolated MongoDB integration tests. It writes LCOV to `reports/coverage/lcov.info`; CI reports coverage without enforcing a percentage threshold. Run `npm run test:coverage:strict` to enforce 100% in each dimension; the pre-commit hook runs this strict command and requires Docker Compose for the Server 8.0/9.0 integration tests.

Coverage uses `nyc` 18 and source maps the compiled runtime files back to TypeScript. The only exclusions are `IMongoDB.ts` and `MongoRunnerOptions.ts`: both define compile-time types and produce no executable behavior. Their contracts remain checked by `npm run typecheck` and `npm run test:types`. GitHub Actions reports LCOV from the package and isolated adapter integration suites but does not enforce the strict 100% threshold; only the local pre-commit hook does.

## GitHub Actions

The workflows run full package checks on Node.js 22 and 24, including the MongoDB 8.0/9.0 standalone and single-node replica-set adapter suites with the locked driver 7.10 baseline. Separate isolated connection smoke tests cover driver endpoints `7.9.1`/`7.10.0` across both runtimes and server lines. The production dependency audit reads the lockfile with `npm audit --omit=dev`; the documentation workflow runs the existing `npm run docs:check` script. This repository has no generated documentation site or configured internal-link checker, so CI does not build a site or claim link validation. Pull request jobs use the PR head commit with read-only repository permissions, do not use `pull_request_target`, and do not receive application secrets. The title check validates event fields inline without checkout or token permissions; Dependabot titles are exempt.

The package manifest and lockfile keep MongoDB driver `7.10.0` as the baseline. CI installs driver `7.9.1` with `--no-save --package-lock=false` only for the isolated connection smoke check; it does not alter the manifest, lockfile, or package support claim. The owner raised the planned 7.6 CI endpoint to 7.9.1 after reviewing MongoDB driver security advisories; see the [support matrix](docs/v1.0.0-support-matrix.md). The tag-only publisher uses Node.js 24 and checks for npm `11.5.1` or later, which supports npm Trusted Publishing. Configure that publisher in npm before using a release tag; it uses OIDC rather than a long-lived npm token.

## Issues and pull requests

- Search existing issues before opening a new one. Describe the goal, relevant context, and steps to reproduce a problem without sharing secrets.
- Follow the target branch stated in the issue or by the maintainer. The repository default branch is `main`.
- Keep pull requests focused and summarize the changes and validation performed.
- For issue-related pull requests, link the issue through GitHub's Development relationship.
- Use a PR title and commit subject in the format `#<issue number>: <imperative title>` when the work is tied to an issue.
- Include relevant tests and documentation when the change affects behavior or contributor instructions.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). For vulnerability reporting, follow [SECURITY.md](SECURITY.md) and do not disclose details in a public issue or pull request.
