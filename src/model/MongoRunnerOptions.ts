import type { Config, IDB, IRunnerOptions } from '@migration-script-runner/core';

/**
 * Runner options shared with MSR Core for the MongoDB adapter.
 *
 * @template Database - Database type extending Core's `IDB` interface.
 * @template RunnerConfig - Configuration type extending Core's `Config` class.
 * @public
 */
export type MongoRunnerOptions<
  Database extends IDB = IDB,
  RunnerConfig extends Config = Config
> = IRunnerOptions<Database, RunnerConfig>;
