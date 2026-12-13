import type { IDatabaseMigrationHandler } from '@migration-script-runner/core';
import { TransactionMode } from '@migration-script-runner/core';
import { MongoClient } from 'mongodb';
import { createRequire } from 'node:module';
import type { IMongoDB } from '../interface/IMongoDB';
import type { MongoConfig } from '../model/MongoConfig';
import { assertSupportedMongoConfig } from '../model/MongoConfig';
import { MongoDatabase } from './MongoDatabase';
import { MongoSessionDatabase } from './MongoSessionDatabase';
import { MongoTransactionContext } from './MongoTransactionContext';
import { MongoTransactionProvider } from './MongoTransactionProvider';
import { SchemaVersionService } from './SchemaVersionService';

const packageRequire = createRequire(__filename);
const { version } = packageRequire('../../package.json') as { version: string };

/**
 * Composes the MongoDB connection and schema-history service for MSR Core.
 *
 * Per-migration transactions are available on replica sets. The session-aware
 * database facade is shared by migration scripts and Core history writes.
 *
 * @implements {IDatabaseMigrationHandler<IMongoDB>}
 */
export class MongoHandler implements IDatabaseMigrationHandler<IMongoDB> {
  /** Connection operations exposed to migration scripts. */
  readonly db: IMongoDB;

  /** Core history persistence for the configured collection. */
  readonly schemaVersion: SchemaVersionService;

  /** Core transaction lifecycle for optional per-migration MongoDB transactions. */
  readonly transactionProvider?: MongoTransactionProvider;

  private constructor(
    public readonly cfg: MongoConfig,
    private readonly databaseConnection: MongoDatabase,
    transactionProvider?: MongoTransactionProvider
  ) {
    this.db = databaseConnection;
    this.schemaVersion = new SchemaVersionService(databaseConnection.database, cfg.tableName);
    this.transactionProvider = transactionProvider;
  }

  /**
   * Create a handler after connecting to the configured MongoDB database.
   *
   * @param config - Validated MongoDB connection and MSR config.
   * @returns An initialized handler with a connected driver client.
   * @throws {TypeError} When required connection settings are missing.
   * @throws {Error} When the connection cannot be established; the URI is not included.
   */
  static async getInstance(config: MongoConfig): Promise<MongoHandler> {
    assertSupportedMongoConfig(config);
    let client: MongoClient | undefined;

    try {
      client = new MongoClient(config.uri);
      await client.connect();
      const database = client.db(config.databaseName);
      let transactionContext: MongoTransactionContext | undefined;
      let transactionProvider: MongoTransactionProvider | undefined;
      if (config.transaction.mode === TransactionMode.PER_MIGRATION) {
        const hello = await client.db('admin').command({ hello: 1 });
        if (hello.msg === 'isdbgrid' || typeof hello.setName !== 'string') {
          throw new Error(
            'MongoDB PER_MIGRATION transactions require a replica set. Use a replica-set connection string or set transaction.mode to NONE.'
          );
        }
        transactionContext = new MongoTransactionContext();
        transactionProvider = new MongoTransactionProvider(client, transactionContext);
      }
      const exposedDatabase = transactionContext
        ? MongoSessionDatabase.wrap(database, transactionContext)
        : database;
      const connection = new MongoDatabase(client, exposedDatabase, transactionProvider);
      return new MongoHandler(config, connection, transactionProvider);
    } catch (error) {
      await client?.close().catch(() => undefined);
      if (error instanceof Error && error.message.startsWith('MongoDB PER_MIGRATION transactions require a replica set.')) {
        throw error;
      }
      if (error instanceof Error) {
        error.message = 'MongoDB connection attempt failed.';
      }
      throw new Error('Could not connect to MongoDB. Check the URI, database name, network access, and credentials.', { cause: error });
    }
  }

  /**
   * Return a stable adapter display name for MSR output.
   *
   * @returns The MongoDB adapter name.
   */
  getName(): string {
    return 'MSR MongoDB Runner';
  }

  /**
   * Return the package version for execution summaries.
   *
   * @returns The installed adapter version.
   */
  getVersion(): string {
    return version;
  }

  /**
   * Close the MongoClient pool owned by this handler.
   *
   * @returns A promise that resolves once the pool is closed.
   */
  async close(): Promise<void> {
    await this.databaseConnection.close();
  }
}
