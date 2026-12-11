import { MigrationScript, type IMigrationInfo, type IMigrationScript } from '@migration-script-runner/core';
import type { Collection, Db, Document } from 'mongodb';
import type { IMongoDB } from '../interface/IMongoDB';

interface MongoMigrationRecord extends Document {
  _id: number;
  name: string;
  timestamp: number;
  startedAt: number;
  finishedAt: number;
  username: string;
  result?: string;
  checksum?: string;
  dryRun?: boolean;
}

/**
 * Persists Core migration metadata in a MongoDB collection.
 *
 * Numeric Core timestamps are stored as both `_id` and `timestamp`, making
 * the migration identity unique through MongoDB's required unique `_id` index.
 *
 * @implements {IMigrationScript<IMongoDB>}
 */
export class MigrationScriptService implements IMigrationScript<IMongoDB> {
  private readonly history: Collection<MongoMigrationRecord>;

  /**
   * Bind migration history operations to the configured collection.
   *
   * @param database - MongoDB database that owns the history collection.
   * @param collectionName - Core's configured schema-history collection name.
   */
  constructor(database: Db, collectionName: string) {
    this.history = database.collection<MongoMigrationRecord>(collectionName);
  }

  /**
   * Return executed migration records ordered by Core's numeric timestamps.
   *
   * @returns Executed migrations in ascending timestamp order.
   */
  async getAllExecuted(): Promise<MigrationScript<IMongoDB>[]> {
    const records = await this.history.find({}, { projection: { _id: 0 } }).sort({ timestamp: 1 }).toArray();
    return records.map((record) => this.toMigrationScript(record));
  }

  /**
   * Insert a successful migration record. Duplicate timestamps fail through `_id` uniqueness.
   *
   * @param details - Core migration metadata, including checksum when available.
   * @returns A promise that resolves after MongoDB persists the record.
   */
  async save(details: IMigrationInfo): Promise<void> {
    const record: MongoMigrationRecord = {
      _id: details.timestamp,
      name: details.name,
      timestamp: details.timestamp,
      startedAt: details.startedAt,
      finishedAt: details.finishedAt,
      username: details.username
    };

    if (details.result !== undefined) {
      record.result = details.result;
    }
    if (details.checksum !== undefined) {
      record.checksum = details.checksum;
    }
    if (details.dryRun !== undefined) {
      record.dryRun = details.dryRun;
    }

    await this.history.insertOne(record);
  }

  /**
   * Delete a migration history record by Core's numeric timestamp.
   *
   * @param timestamp - Migration identity to remove.
   * @returns A promise that resolves after the delete request completes.
   */
  async remove(timestamp: number): Promise<void> {
    await this.history.deleteOne({ _id: timestamp });
  }

  private toMigrationScript(record: MongoMigrationRecord): MigrationScript<IMongoDB> {
    const migration = new MigrationScript<IMongoDB>(record.name, '', record.timestamp);
    Object.assign(migration, record);
    return migration;
  }
}
