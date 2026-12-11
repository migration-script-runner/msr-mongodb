import {
  BackupMode,
  Config,
  ConfigLoader,
  DuplicateTimestampMode,
  RollbackStrategy,
  TransactionMode,
  type ConfigLoaderOptions
} from '@migration-script-runner/core';

/**
 * MongoDB connection and MSR configuration.
 *
 * Set `uri` and `databaseName` through the constructor fields, configuration
 * file, CLI flags, or the `MSR_MONGODB_URI` and
 * `MSR_MONGODB_DATABASE_NAME` environment variables. The URI is never included
 * in adapter log messages or connection errors.
 *
 * The defaults disable transactions, automatic backup/rollback, and locking.
 * This matches the initial adapter boundary; run only one migration process
 * against a database and arrange a MongoDB backup outside MSR before running.
 *
 * @example
 * ```typescript
 * const config = new MongoConfig();
 * config.uri = process.env.MSR_MONGODB_URI ?? '';
 * config.databaseName = 'application';
 * config.folder = './migrations';
 * const runner = await MongoRunner.getInstance({ config });
 * ```
 *
 * @public
 */
export class MongoConfig extends Config {
  /** MongoDB connection URI. Treat this value as a secret. */
  uri = '';

  /** Database name used by the runner; required even when the URI includes one. */
  databaseName = '';

  /**
   * Create configuration with the currently supported v1 defaults.
   *
   * @returns A MongoDB config with non-transactional, no-backup defaults.
   */
  constructor() {
    super();
    this.transaction.mode = TransactionMode.NONE;
    this.rollbackStrategy = RollbackStrategy.NONE;
    this.backupMode = BackupMode.MANUAL;
    this.locking.enabled = false;
    this.duplicateTimestampMode = DuplicateTimestampMode.ERROR;
  }
}

/**
 * Loads Core options plus MongoDB connection settings from configuration files
 * and explicit MongoDB environment variables.
 *
 * @public
 */
export class MongoConfigLoader extends ConfigLoader<MongoConfig> {
  /**
   * Load a MongoConfig while preserving Core's normal file and environment precedence.
   *
   * @param overrides - Highest-priority configuration values.
   * @param options - Core config-file lookup options.
   * @param defaults - Typed starting config, if supplied by the caller.
   * @returns The fully loaded MongoDB config.
   */
  override load(
    overrides?: Partial<MongoConfig>,
    options?: ConfigLoaderOptions,
    defaults?: MongoConfig
  ): MongoConfig {
    return super.load(overrides, options, defaults ?? new MongoConfig());
  }

  /**
   * Apply Core's MSR variables and the adapter-specific URI/database variables.
   *
   * @param config - Config to update.
   */
  override applyEnvironmentVariables(config: MongoConfig): void {
    super.applyEnvironmentVariables(config);
    config.uri = ConfigLoader.loadFromEnv('MSR_MONGODB_URI', config.uri);
    config.databaseName = ConfigLoader.loadFromEnv('MSR_MONGODB_DATABASE_NAME', config.databaseName);
  }
}

/**
 * Reject Core modes that this initial adapter does not implement.
 *
 * @param config - Resolved MongoDB configuration.
 * @throws {Error} If transactions, automatic backup/rollback, or locking are enabled.
 */
export function assertSupportedMongoConfig(config: MongoConfig): void {
  if (config.uri.trim().length === 0) {
    throw new TypeError('MongoDB URI is required; set MSR_MONGODB_URI or pass --uri.');
  }

  if (config.databaseName.trim().length === 0) {
    throw new TypeError('MongoDB database name is required; set MSR_MONGODB_DATABASE_NAME or pass --database-name.');
  }

  if (config.transaction.mode !== TransactionMode.NONE) {
    throw new Error('MongoDB transactions are not supported by this adapter. Set transaction.mode to NONE.');
  }

  if (config.rollbackStrategy !== RollbackStrategy.NONE || config.backupMode !== BackupMode.MANUAL) {
    throw new Error('Automatic MongoDB backup and rollback are not supported. Use RollbackStrategy.NONE and BackupMode.MANUAL.');
  }

  if (config.locking.enabled) {
    throw new Error('MongoDB distributed locking is not implemented. Run one migration process per database and disable locking.');
  }
}
