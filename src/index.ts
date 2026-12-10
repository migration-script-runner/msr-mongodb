import type {Config, IDB, IRunnerOptions} from '@migration-script-runner/core';

/**
 * Minimal runner options shared with MSR Core for the MongoDB adapter.
 *
 * @public
 */
export type MongoRunnerOptions = IRunnerOptions<IDB, Config>;
