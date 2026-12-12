# Agent Guidance

These instructions apply to this repository. Treat checked-in files as the source of truth and verify claims against the current checkout.

## Project Purpose and Current State

MSR MongoDB is the MongoDB adapter project for Migration Script Runner (MSR). The repository has an npm and TypeScript package at version `1.0.0` with a public MongoDB runner, config, database interface and Core options type. It connects to MongoDB, stores Core migration history, and provides API and CLI migration paths. Integration tests execute migrations against disposable standalone MongoDB services. GitHub Actions also runs server/driver connection smoke checks. The npm package has not been published.

The owner-approved v1.0.0 targets are MongoDB Server `8.0` and `9.0`. The adapter's migration path has integration coverage against pinned standalone images for both lines; this does not establish replica-set or sharded behavior. The package baseline is MongoDB Node.js driver `7.10`; CI smoke-checks lower driver endpoint `7.9.1` separately because MongoDB release notes report security fixes in that version. Node.js runtime targets are `22/24`. Keep server versions, driver versions, and Node.js versions distinct in documentation and tests.

## Repository Map

- `package.json` and `package-lock.json` define package identity, exports, dependencies, supported Node engines, and npm scripts.
- `src/index.ts` exports `MongoRunner`, `MongoConfig`, `MongoConfigLoader`, `IMongoDB` and `MongoRunnerOptions`; `src/cli.ts` builds the `msr-mongodb` CLI.
- `src/service/` contains the Mongo client wrapper, Core migration handler, schema history collection and migration record persistence.
- `tsconfig.json` builds the source into `dist/`; `tsconfig.type-tests.json` checks public declarations without emitting files.
- `test/unit/` and `test/package/` contain TypeScript Mocha/Chai suites; `test/integration/` contains TypeScript Mocha/Chai tests against isolated MongoDB. `test/scripts/` contains JavaScript repository-script tests using Node's built-in test runner; `test/types/` checks public exports at compile time.
- `docker-compose.integration.yml` defines loopback-only, disposable MongoDB Server `8.0.40` and `9.0.9` services pinned by multi-architecture image digest. The integration suite checks the dedicated local URI and server version, executes migrations through API and CLI, verifies history and failure behavior, and cleans up unique databases/services. These tests cover standalone topology only.
- `.github/workflows/` contains main-branch/PR CI, production dependency audit, Markdown documentation checks, PR title validation, and tag-triggered npm provenance publishing. PR validation is read-only and does not receive application secrets.
- `.nycrc` configures TypeScript source-mapped `nyc` coverage and LCOV output at `reports/coverage/lcov.info`; `.husky/pre-commit` runs the strict local coverage gate.
- `CONTRIBUTING.md` documents local setup and current package and integration commands; `SECURITY.md` and `CODE_OF_CONDUCT.md` describe reporting limitations and community standards.
- `docs/v1.0.0-support-matrix.md` records approved targets, tested adapter behavior, and remaining topology/transaction/backup decisions.
- `docs/getting-started.md` documents checkout setup, connection configuration, CLI/library usage, and adapter limits; `README.md` links to it.
- `.agents/skills/` contains MongoDB-specific commit, documentation, GitHub PR/release, changelog, and conditional SonarCloud guidance. The SonarCloud helper requires a project key and organization verified for this repository; its presence does not mean the service is configured.

## Development Commands

Run these from the repository root after `npm ci`:

- `npm run build` — clean and compile the TypeScript package.
- `npm run typecheck` — type-check source, Mocha tests, and public API type tests.
- `npm run lint` — lint source and tests.
- `npm run test:scripts` — run isolated JavaScript repository-script tests with Node's built-in test runner.
- `npm run test:unit` — run the TypeScript Mocha/Chai unit and built-package suites.
- `npm run test:types` — compile the public-export type test as a standalone check.
- `npm test` — build, type-check, lint, run script and Mocha suites, then run isolated integration tests; requires Docker Compose.
- `npm run test:coverage` — produce statement, branch, function, and line coverage plus LCOV at `reports/coverage/lcov.info` across unit, package, and isolated integration suites. Coverage percentages do not fail CI.
- `npm run test:coverage:strict` — run the complete local suite and enforce 100% coverage in each dimension; requires Docker Compose.
- `npm run test:integration` — start each pinned MongoDB service in a disposable Compose project, run the integration smoke test, and remove its containers and volumes. Requires Docker Compose.
- `npm run test:integration:8.0` and `npm run test:integration:9.0` — run one Server target.
- `npm run test:integration:service:8.0` / `npm run test:integration:service:9.0` — start a service manually; use `npm run test:integration:run -- 8.0` or `-- 9.0`, then `npm run test:integration:service:stop` to stop it.
- `node ./dist/cli.js migrate --folder ./migrations` — run the built CLI after setting `MSR_MONGODB_URI` and `MSR_MONGODB_DATABASE_NAME`.
- `npm run docs:check` — lint the README and checked-in Markdown docs.

The integration configuration reads only `MSR_MONGODB_TEST_URI` and `MSR_MONGODB_EXPECTED_SERVER_VERSION`; the runner supplies a credential-free `127.0.0.1:27018` URI and explicitly overrides `MSR_MONGODB_URI` to that loopback endpoint. Tests pass explicit test configuration and never fall back to production-style `MONGODB_URI` or `.env` values. The config rejects non-loopback hosts, credentials, other ports, URI database paths, and query options before connecting. Tests use unique databases and drop them in cleanup hooks; the Compose runner removes the service and volumes even when a test fails. These checks exercise the standalone adapter path only, not replica-set or sharded behavior. `npm pack --dry-run` inspects package contents without publishing. Do not run `npm publish` or create a release tag without explicit authorization.

Coverage excludes only the compiled `IMongoDB` interface and `MongoRunnerOptions` type alias because they contain no runtime behavior; their compile-time contracts are checked by `npm run test:types`. The 100% threshold is enforced locally, not as a GitHub Actions CI requirement.

## Change Expectations

- Make the smallest change that satisfies the request.
- Add tests for behavior when the relevant test setup exists; update documentation when public behavior or usage changes.
- Do not claim MongoDB behavior, server integration coverage, CI behavior, or release status without current evidence.
- Check generated output before editing it. Build output under `dist/` is generated and ignored.
- Keep Server `8.0/9.0`, Node.js `22/24`, driver `7.10` package baseline, and `7.9.1` compatibility smoke endpoint as separate dimensions. The compatibility table is upstream evidence, not proof that this adapter was integration-tested.

## Documentation

- Keep README development status accurate to the current checkout.
- Include installation, commands, configuration, and API examples only after confirming them in implementation and package configuration.
- Verify links and commands against checked-in paths or confirmed destinations.

## Git Workflow

- Work in this repository checkout and inspect `git status` before changing files.
- Run all `gh` commands only from this repository's root. Before each invocation, verify that `pwd` matches `git rev-parse --show-toplevel`; never run `gh` from another checkout or directory.
- Stage only files covered by the user's request, and review the staged diff before committing.
- Do not stage, commit, push, create or update pull requests, or mutate GitHub issues unless the user explicitly asks.
