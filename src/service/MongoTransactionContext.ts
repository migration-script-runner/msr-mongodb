import type { ClientSession } from 'mongodb';

/** Holds the transaction session currently shared by Core and MongoDB calls. */
export class MongoTransactionContext {
  private session: ClientSession | undefined;

  /** Return the active session, if Core is executing a migration transaction. */
  get activeSession(): ClientSession | undefined {
    return this.session;
  }

  /** Activate a session for migration and history operations. */
  activate(session: ClientSession): void {
    if (this.session) {
      throw new Error('A MongoDB migration transaction is already active.');
    }
    this.session = session;
  }

  /** Remove the active session after commit or rollback. */
  clear(session: ClientSession): void {
    if (this.session === session) {
      this.session = undefined;
    }
  }
}
