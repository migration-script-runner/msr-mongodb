import type {Config, IDB, IRunnerOptions} from '@migration-script-runner/core';
import type {MongoRunnerOptions} from '@migration-script-runner/mongodb';

type IsEqual<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends
    (<Value>() => Value extends Right ? 1 : 2) ? true : false;
type Assert<Value extends true> = Value;

/** Compile-time check that the package export is the minimal Core contract. */
export type MongoRunnerOptionsMatchesCore = Assert<
    IsEqual<MongoRunnerOptions, IRunnerOptions<IDB, Config>>
>;
