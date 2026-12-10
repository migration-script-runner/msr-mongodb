# Agent Guidance

These instructions apply to this repository. Treat checked-in files as the source of truth and verify claims against the current checkout.

## Project Purpose and Current State

MSR MongoDB is the MongoDB adapter project for Migration Script Runner (MSR). The repository has an npm and TypeScript package foundation at version `1.0.0`, including a public `MongoRunnerOptions` type alias to MSR Core. It does not yet implement a MongoDB runner or execute migration behavior. Package and type tests do not connect to MongoDB; an isolated server integration environment is planned in issue #5. There are no CI workflows or user-facing installation/usage guides yet.

The owner-approved v1.0.0 targets are MongoDB Server `8.0` and `9.0`. They are planned support targets, not adapter-tested server support. The package baseline is MongoDB Node.js driver `7.10`, with `7.6–7.10` as the compatibility-check range and Node.js `22/24` as runtime targets. Keep server versions, driver versions, and Node.js versions distinct in documentation and tests.

## Repository Map

- `package.json` and `package-lock.json` define package identity, exports, dependencies, supported Node engines, and npm scripts.
- `src/index.ts` exports the currently available public type alias. Add actual adapter APIs only with their implementation.
- `tsconfig.json` builds the source into `dist/`; `tsconfig.type-tests.json` checks public declarations without emitting files.
- `test/unit/` covers package metadata and support-matrix wording; `test/types/` checks package exports at compile time; `test/package/` checks the built package entry point. These are not MongoDB server integration tests.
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
- `npm run docs:check` — lint the README and checked-in Markdown docs.

Do not treat `test:package` as a MongoDB integration test. Add the real disposable-server test command and harness through issue #5; tests must not require production credentials or endpoints. `npm pack --dry-run` inspects package contents without publishing. Do not run `npm publish` or create a release tag without explicit authorization.

## Change Expectations

- Make the smallest change that satisfies the request.
- Add tests for behavior when the relevant test setup exists; update documentation when public behavior or usage changes.
- Do not claim MongoDB behavior, server integration coverage, CI behavior, or release status without current evidence.
- Check generated output before editing it. Build output under `dist/` is generated and ignored.
- Keep Server `8.0/9.0`, Node.js `22/24`, and driver `7.6–7.10` as separate dimensions. The compatibility table is upstream evidence, not proof that this adapter was integration-tested.

## Documentation

- Keep README development status accurate to the current checkout.
- Include installation, commands, configuration, and API examples only after confirming them in implementation and package configuration.
- Verify links and commands against checked-in paths or confirmed destinations.

## Git Workflow

- Work in this repository checkout and inspect `git status` before changing files.
- Run all `gh` commands only from this repository's root. Before each invocation, verify that `pwd` matches `git rev-parse --show-toplevel`; never run `gh` from another checkout or directory.
- Stage only files covered by the user's request, and review the staged diff before committing.
- Do not stage, commit, push, create or update pull requests, or mutate GitHub issues unless the user explicitly asks.
