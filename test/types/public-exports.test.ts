import type {Config, IDB, IRunnerOptions} from '@migration-script-runner/core';
import {MongoConfig, MongoRunner, type IMongoDB, type MongoRunnerOptions} from '@migration-script-runner/mongodb';

type IsEqual<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends
    (<Value>() => Value extends Right ? 1 : 2) ? true : false;
type Assert<Value extends true> = Value;

interface SpecializedMongoDatabase extends IDB {
    databaseName: string;
}

interface SpecializedMongoConfig extends Config {
    connectionString: string;
}

/** Compile-time check that default package options match the Core contract. */
export type DefaultMongoRunnerOptionsMatchCore = Assert<
    IsEqual<MongoRunnerOptions, IRunnerOptions<IDB, Config>>
>;

/** Compile-time check that package options preserve specialized adapter types. */
export type SpecializedMongoRunnerOptionsMatchCore = Assert<
    IsEqual<
        MongoRunnerOptions<SpecializedMongoDatabase, SpecializedMongoConfig>,
        IRunnerOptions<SpecializedMongoDatabase, SpecializedMongoConfig>
    >
>;

/** Compile-time checks that the runner factory and Mongo config are public. */
export type MongoRunnerFactoryIsAsync = Assert<
    ReturnType<typeof MongoRunner.getInstance> extends Promise<MongoRunner> ? true : false
>;

export type MongoConfigExposesConnectionFields = Assert<
    MongoConfig extends { uri: string; databaseName: string } ? true : false
>;

export type MongoDatabaseExtendsCoreDatabase = Assert<IMongoDB extends IDB ? true : false>;
