import type { IDatabaseMigrationHandler } from '@migration-script-runner/core';
import { MongoClient } from 'mongodb';
import { createRequire } from 'node:module';
import type { IMongoDB } from '../interface/IMongoDB';
import type { MongoConfig } from '../model/MongoConfig';
import { assertSupportedMongoConfig } from '../model/MongoConfig';
import { MongoDatabase } from './MongoDatabase';
import { SchemaVersionService } from './SchemaVersionService';

const packageRequire = createRequire(__filename);
const { version } = packageRequire('../../package.json') as { version: string };

/**
 * Composes the MongoDB connection and schema-history service for MSR Core.
 *
 * The handler intentionally has no backup, transaction, or locking provider in
 * this initial adapter implementation.
 *
 * @implements {IDatabaseMigrationHandler<IMongoDB>}
 */
export class MongoHandler implements IDatabaseMigrationHandler<IMongoDB> {
  /** Connection operations exposed to migration scripts. */
  readonly db: IMongoDB;

  /** Core history persistence for the configured collection. */
  readonly schemaVersion: SchemaVersionService;

  private constructor(
    public readonly cfg: MongoConfig,
    private readonly databaseConnection: MongoDatabase
  ) {
    this.db = databaseConnection;
    this.schemaVersion = new SchemaVersionService(databaseConnection.database, cfg.tableName);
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
      const connection = new MongoDatabase(client, database);
      return new MongoHandler(config, connection);
    } catch {
      await client?.close().catch(() => undefined);
      throw new Error('Could not connect to MongoDB. Check the URI, database name, network access, and credentials.');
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
