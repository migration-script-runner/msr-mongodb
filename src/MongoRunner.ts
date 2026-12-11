import { MigrationScriptRunner, type IRunnerDependencies } from '@migration-script-runner/core';
import { MongoConfig, MongoConfigLoader, assertSupportedMongoConfig } from './model/MongoConfig';
import type { IMongoDB } from './interface/IMongoDB';
import { MongoHandler } from './service/MongoHandler';
import type { MongoRunnerOptions } from './model/MongoRunnerOptions';

/**
 * MSR Core runner connected to MongoDB.
 *
 * A runner owns one MongoClient pool. `migrate()` closes that pool when the
 * migration command finishes; call `close()` after other Core operations.
 *
 * @example
 * ```typescript
 * const runner = await MongoRunner.getInstance({
 *   config: Object.assign(new MongoConfig(), {
 *     uri: process.env.MSR_MONGODB_URI ?? '',
 *     databaseName: 'application'
 *   })
 * });
 * const result = await runner.migrate();
 * ```
 *
 * @public
 */
export class MongoRunner extends MigrationScriptRunner<IMongoDB, MongoHandler, MongoConfig> {
  private constructor(dependencies: IRunnerDependencies<IMongoDB, MongoHandler, MongoConfig>) {
    super(dependencies);
  }

  /**
   * Create a runner with an asynchronously connected MongoDB handler.
   *
   * @param options - Core runner options with optional typed MongoDB config.
   * @returns A connected MongoRunner.
   * @throws {TypeError} When URI or database name is missing.
   * @throws {Error} When unsupported Core modes are requested or connection fails.
   */
  static override getInstance(
    options: MongoRunnerOptions<IMongoDB, MongoConfig> = {}
  ): Promise<MongoRunner> {
    const runnerOptions = {
      ...options,
      configLoader: options.configLoader ?? new MongoConfigLoader()
    };

    return this.createInstance(
      runnerOptions,
      () => new MongoConfig(),
      async (config) => {
        assertSupportedMongoConfig(config);
        return MongoHandler.getInstance(config);
      },
      (dependencies) => new MongoRunner(dependencies)
    );
  }

  /**
   * Run pending migrations and release the MongoDB client after the run.
   *
   * @param targetVersion - Optional Core migration timestamp to migrate through.
   * @returns Core's migration result.
   */
  override async migrate(targetVersion?: number) {
    try {
      return await super.migrate(targetVersion);
    } finally {
      await this.close();
    }
  }

  /**
   * Close the MongoDB client pool for library callers using other Core operations.
   *
   * @returns A promise that resolves after the owned connection pool is closed.
   */
  async close(): Promise<void> {
    await this.handler.close();
  }
}
