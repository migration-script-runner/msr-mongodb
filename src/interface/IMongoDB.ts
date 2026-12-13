import type { ICallbackTransactionalDB } from '@migration-script-runner/core';
import type { ClientSession, Db } from 'mongodb';

/**
 * MongoDB database operations exposed to migration scripts.
 *
 * Migration scripts use the MongoDB Node.js driver API. When Core's
 * `PER_MIGRATION` mode is enabled, the adapter injects its private transaction
 * session into supported operations and rejects access paths that could bypass
 * that session.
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
export interface IMongoDB extends ICallbackTransactionalDB<ClientSession> {
  /** MongoDB database selected by the adapter configuration. */
  readonly database: Db;
}
