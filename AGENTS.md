# Agent Guidance

These instructions apply to this repository. Treat checked-in files as the source of truth and verify claims against the current checkout.

## Project Purpose and Current State

MSR MongoDB is the MongoDB adapter project for Migration Script Runner (MSR). The repository has an npm and TypeScript package foundation at version `1.0.0`, including a public `MongoRunnerOptions` type alias to MSR Core. It does not yet implement a MongoDB runner or execute migration behavior. GitHub Actions validates the package and runs Docker integration smoke tests against isolated MongoDB services; those smoke tests do not exercise adapter behavior. There are no user-facing adapter installation/usage guides yet.

The owner-approved v1.0.0 targets are MongoDB Server `8.0` and `9.0`. They are planned support targets, not adapter-tested server support. The package baseline is MongoDB Node.js driver `7.10`; CI smoke-checks lower driver endpoint `7.9.1` separately because MongoDB release notes report security fixes in that version. Node.js runtime targets are `22/24`. Keep server versions, driver versions, and Node.js versions distinct in documentation and tests.

## Repository Map

- `package.json` and `package-lock.json` define package identity, exports, dependencies, supported Node engines, and npm scripts.
- `src/index.ts` exports the currently available public type alias. Add actual adapter APIs only with their implementation.
- `tsconfig.json` builds the source into `dist/`; `tsconfig.type-tests.json` checks public declarations without emitting files.
- `test/unit/` covers package metadata and support-matrix wording; `test/types/` checks package exports at compile time; `test/package/` checks the built package entry point. These are not MongoDB server integration tests.
- `docker-compose.integration.yml` defines loopback-only, disposable MongoDB Server `8.0.40` and `9.0.9` services pinned by multi-architecture image digest. `test/integration/` validates the dedicated local URI, server version, fixture round-trip, and cleanup; it does not test migration behavior.
- `.github/workflows/` contains main-branch/PR CI, production dependency audit, Markdown documentation checks, PR title validation, and tag-triggered npm provenance publishing. PR validation is read-only and does not receive application secrets.
- `CONTRIBUTING.md` documents local setup and current package and integration commands; `SECURITY.md` and `CODE_OF_CONDUCT.md` describe reporting limitations and community standards.
- `docs/v1.0.0-support-matrix.md` records approved targets, proposed adapter boundaries, and planned integration verification.
- `README.md` describes the project and its current development status.
- `.agents/skills/` contains task-specific guidance. Some skills were copied from another adapter; verify their applicability before following repository-specific paths or commands.

## Development Commands

Run these from the repository root after `npm ci`:

- `npm run build` — clean and compile the TypeScript package.
- `npm run lint` — lint source and tests.
- `npm run test:unit` — run metadata and matrix tests.
- `npm run test:types` — compile the public-export type test.
- `npm run test:package` — verify the built package self-reference.
- `npm test` — build, lint, and run unit, type, and package tests.
- `npm run test:integration` — start each pinned MongoDB service in a disposable Compose project, run the integration smoke test, and remove its containers and volumes. Requires Docker Compose.
- `npm run test:integration:8.0` and `npm run test:integration:9.0` — run one Server target.
- `npm run test:integration:service:8.0` / `npm run test:integration:service:9.0` — start a service manually; use `npm run test:integration:run -- 8.0` or `-- 9.0`, then `npm run test:integration:service:stop` to stop it.
- `npm run docs:check` — lint the README and checked-in Markdown docs.

The integration configuration reads only `MSR_MONGODB_TEST_URI` and `MSR_MONGODB_EXPECTED_SERVER_VERSION`; the runner supplies a credential-free `127.0.0.1:27018` URI and never reads production-style `MONGODB_URI` or `.env` values. The config rejects non-loopback hosts, credentials, other ports, URI database paths, and query options before connecting. The smoke test uses a unique database and collection and drops the database in an `after` hook; the Compose runner removes the service even when the test fails. These checks establish the disposable test path, not MongoDB adapter behavior. `npm pack --dry-run` inspects package contents without publishing. Do not run `npm publish` or create a release tag without explicit authorization.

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
