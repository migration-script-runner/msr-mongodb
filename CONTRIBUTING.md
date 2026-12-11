# Contributing to MSR MongoDB

Thank you for your interest in contributing. Use GitHub Issues and pull requests for project work. Do not include personal contact details or secrets in public project content.

## Development setup

The package supports Node.js `^22.13.0` or `^24.0.0`, as declared in [`package.json`](package.json). Install dependencies from the repository root:

```bash
npm ci
```

Run the package checks and Markdown check:

```bash
npm test
npm run docs:check
```

`npm test` builds the TypeScript package, runs lint, unit tests, public type checks, and the package entrypoint test. `npm run docs:check` checks Markdown formatting. These package checks do not require Docker and do not connect to MongoDB.

## MongoDB integration smoke tests

The integration environment uses Docker Compose and Docker Official MongoDB images pinned to Server `8.0.40` and `9.0.9`, matching the owner-approved Server `8.0` and `9.0` target lines. The images bind to `127.0.0.1:27018`, use no credentials or persistent volume, and are removed after an automated test run.

Run both disposable service checks, or one target line:

```bash
npm run test:integration
npm run test:integration:8.0
npm run test:integration:9.0
```

The runner starts the selected Compose service, waits for its health check, runs the smoke test with a unique database and collection, prints service logs on failure, then drops test data and removes the container. The test verifies the server major/minor version and a fixture round-trip; it does not test adapter migration behavior. Later implementation work must add its own behavioral tests. The same npm commands can be used by CI; workflow configuration is tracked separately.

For manual diagnosis, start one service, run the smoke test against it, inspect its logs if needed, and stop it:

```bash
npm run test:integration:service:8.0
npm run test:integration:run -- 8.0
docker compose -f docker-compose.integration.yml --profile mongo8 logs mongo8
npm run test:integration:service:stop
```

Use the corresponding `9.0` service and version argument to inspect that server line. Stop a manually started service before switching versions.

The runner supplies only `MSR_MONGODB_TEST_URI=mongodb://127.0.0.1:27018` and the selected expected Server version. The harness does not read `MONGODB_URI`, `.env` files, or production credentials, and refuses non-loopback targets, credentials, a different port, URI database paths, or URI options before connecting. Do not add production access or credentials to these tests.

The [Docker Official MongoDB image](https://hub.docker.com/_/mongo) and [MongoDB Docker installation guide](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-community-with-docker/) describe the service image used here.

## Issues and pull requests

- Search existing issues before opening a new one. Describe the goal, relevant context, and steps to reproduce a problem without sharing secrets.
- Follow the target branch stated in the issue or by the maintainer. The repository default branch is `main`.
- Keep pull requests focused and summarize the changes and validation performed.
- For issue-related pull requests, link the issue through GitHub's Development relationship.
- Use a PR title and commit subject in the format `#<issue number>: <imperative title>` when the work is tied to an issue.
- Include relevant tests and documentation when the change affects behavior or contributor instructions.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). For vulnerability reporting, follow [SECURITY.md](SECURITY.md) and do not disclose details in a public issue or pull request.
