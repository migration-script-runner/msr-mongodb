import type { ISchemaVersion } from '@migration-script-runner/core';
import { MongoServerError } from 'mongodb';
import type { IMongoDB } from '../interface/IMongoDB';
import { MigrationScriptService } from './MigrationScriptService';

/**
 * Creates and validates the MongoDB collection used for Core migration history.
 *
 * Each migration timestamp is persisted as `_id`; MongoDB's unique `_id` index
 * therefore enforces one history record per Core migration identity.
 *
 * @implements {ISchemaVersion<IMongoDB>}
 */
export class SchemaVersionService implements ISchemaVersion<IMongoDB> {
  /** Core's history record operations for the configured collection. */
  readonly migrationRecords: MigrationScriptService;

  /**
   * Bind the schema-version contract to the selected database and collection.
   *
   * @param database - MongoDB database selected for migration execution.
   * @param collectionName - Core's configured schema-history collection name.
   */
  constructor(
    private readonly database: IMongoDB['database'],
    collectionName: string
  ) {
    this.migrationRecords = new MigrationScriptService(database, collectionName);
  }

  /**
   * Check whether the named history collection exists.
   *
   * @param collectionName - Collection name supplied by MSR Core.
   * @returns `true` when the collection exists.
   */
  async isInitialized(collectionName: string): Promise<boolean> {
    return this.database.listCollections({ name: collectionName, type: 'collection' }, { nameOnly: true }).hasNext();
  }

  /**
   * Create the history collection; an existing collection is left intact.
   *
   * @param collectionName - Collection name supplied by MSR Core.
   * @returns `true` if created, or `false` if it already existed.
   */
  async createTable(collectionName: string): Promise<boolean> {
    try {
      await this.database.createCollection(collectionName);
      return true;
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 48) {
        return false;
      }

      throw error;
    }
  }

  /**
   * Confirm that the collection exists and retains MongoDB's required `_id` index.
   *
   * @param collectionName - Collection name supplied by MSR Core.
   * @returns `true` if the collection has the required identity index.
   */
  async validateTable(collectionName: string): Promise<boolean> {
    const isInitialized = await this.isInitialized(collectionName);
    if (!isInitialized) {
      return false;
    }

    const indexes = await this.database.collection(collectionName).listIndexes().toArray();
    // MongoDB's built-in _id index is unique even when listIndexes omits `unique: true`.
    return indexes.some((index) => index.name === '_id_' && index.key._id === 1);
  }
}
