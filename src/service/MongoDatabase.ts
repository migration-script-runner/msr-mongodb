import type { Db, MongoClient } from 'mongodb';
import type { IMongoDB } from '../interface/IMongoDB';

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
    public readonly database: Db
  ) {}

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
