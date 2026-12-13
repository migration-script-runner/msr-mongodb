import type { ClientSession, Db, MongoClient } from 'mongodb';
import type { IMongoDB } from '../interface/IMongoDB';
import type { MongoTransactionProvider } from './MongoTransactionProvider';

/**
 * MSR's connection wrapper around one connected MongoDB client and database.
 *
 * @implements {IMongoDB}
 */
export class MongoDatabase implements IMongoDB {
  [key: string]: unknown;

  private isClosed = false;

  /**
   * Create the database wrapper.
   *
   * @param client - Connected driver client whose pool this wrapper owns.
   * @param database - Selected MongoDB database.
   */
  constructor(
    private readonly client: MongoClient,
    public readonly database: Db,
    private readonly transactionProvider?: MongoTransactionProvider
  ) {}

  /**
   * Run a callback with the adapter-managed transaction session.
   *
   * Core invokes the handler transaction provider automatically for
   * `PER_MIGRATION`; migration scripts must not nest this method inside `up()`.
   *
   * @param callback - Async work to run with the active MongoDB session.
   * @returns The callback result after the transaction commits.
   * @throws {Error} If transaction mode is not configured, a transaction is
   * already active, or MongoDB cannot commit/abort the transaction.
   */
  async runTransaction<T>(callback: (session: ClientSession) => Promise<T>): Promise<T> {
    if (!this.transactionProvider) {
      throw new Error('MongoDB transactions require transaction.mode PER_MIGRATION and a replica set.');
    }

    return this.transactionProvider.runTransaction(callback);
  }

  /**
   * Ping MongoDB to confirm that the selected database is reachable.
   *
   * @returns `true` when the ping succeeds; otherwise `false`.
   */
  async checkConnection(): Promise<boolean> {
    try {
      await this.database.command({ ping: 1 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Close the driver's connection pool once.
   *
   * @returns A promise that resolves after MongoDB sockets are closed.
   */
  async close(): Promise<void> {
    if (this.isClosed) {
      return;
    }

    this.isClosed = true;
    await this.client.close();
  }
}
