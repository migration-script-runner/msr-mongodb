import type { ITransactionProvider } from '@migration-script-runner/core';
import type { ClientSession, MongoClient } from 'mongodb';
import type { IMongoDB } from '../interface/IMongoDB';
import { MongoTransactionContext } from './MongoTransactionContext';

/** Core transaction provider that binds each migration to one Mongo session. */
export class MongoTransactionProvider implements ITransactionProvider<IMongoDB> {
  private session: ClientSession | undefined;

  /** Create a provider for the connected client and shared database facade. */
  constructor(
    private readonly client: MongoClient,
    private readonly context: MongoTransactionContext
  ) {}

  /** Start one transaction and expose its session to adapter database calls. */
  async begin(): Promise<void> {
    if (this.session) {
      throw new Error('A MongoDB migration transaction is already active.');
    }

    const session = this.client.startSession();
    try {
      session.startTransaction();
      this.context.activate(session);
      this.session = session;
    } catch (error) {
      await session.endSession();
      throw error;
    }
  }

  /** Run caller work using the same session that adapter database calls receive. */
  async runTransaction<T>(callback: (session: ClientSession) => Promise<T>): Promise<T> {
    await this.begin();
    try {
      const result = await callback(this.requireSession());
      await this.commit();
      return result;
    } catch (error) {
      if (this.session) {
        await this.rollback();
      }
      throw error;
    }
  }

  /** Commit the active migration and its history record together. */
  async commit(): Promise<void> {
    const session = this.requireSession();
    await session.commitTransaction();
    await this.finish(session);
  }

  /** Abort the active migration and its history record together. */
  async rollback(): Promise<void> {
    const session = this.requireSession();
    try {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }
    } finally {
      await this.finish(session);
    }
  }

  private requireSession(): ClientSession {
    if (!this.session) {
      throw new Error('No active MongoDB migration transaction.');
    }
    return this.session;
  }

  private async finish(session: ClientSession): Promise<void> {
    this.context.clear(session);
    this.session = undefined;
    await session.endSession();
  }
}
