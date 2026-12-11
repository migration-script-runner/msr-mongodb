import type { IDB } from '@migration-script-runner/core';
import type { Db } from 'mongodb';

/**
 * MongoDB database operations exposed to migration scripts.
 *
 * The adapter deliberately exposes a database handle without a session or
 * transaction API. Migration scripts use the MongoDB Node.js driver directly.
 *
 * @example
 * ```typescript
 * export default class CreateUsers {
 *   async up(db: IMongoDB): Promise<string> {
 *     await db.database.collection('users').createIndex({ email: 1 }, { unique: true });
 *     return 'Created the users email index';
 *   }
 * }
 * ```
 *
 * @public
 */
export interface IMongoDB extends IDB {
  /** MongoDB database selected by the adapter configuration. */
  readonly database: Db;
}
