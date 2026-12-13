import type { ClientSession, Collection, Db, Document } from 'mongodb';
import { MongoTransactionContext } from './MongoTransactionContext';

const collectionSessionIndexes: Readonly<Record<string, number>> = {
  bulkWrite: 1,
  countDocuments: 1,
  deleteMany: 1,
  deleteOne: 1,
  distinct: 2,
  find: 1,
  findOne: 1,
  findOneAndDelete: 1,
  findOneAndReplace: 2,
  findOneAndUpdate: 2,
  insertMany: 1,
  insertOne: 1,
  replaceOne: 2,
  updateMany: 2,
  updateOne: 2
};

function withSession(args: unknown[], optionsIndex: number, session: ClientSession): unknown[] {
  const nextArgs = [...args];
  const currentOptions = nextArgs[optionsIndex];
  if (currentOptions === undefined) {
    nextArgs[optionsIndex] = { session };
  } else if (typeof currentOptions === 'object' && currentOptions !== null && !Array.isArray(currentOptions)) {
    const options = currentOptions as Record<string, unknown>;
    if (options.session !== undefined && options.session !== session) {
      throw new Error('MongoDB migration operations must use the adapter-managed transaction session.');
    }
    nextArgs[optionsIndex] = { ...options, session };
  } else {
    throw new Error('This MongoDB operation cannot be safely enlisted in the migration transaction.');
  }
  return nextArgs;
}

function invokeWithSession(
  target: object,
  property: string,
  value: CallableFunction,
  args: unknown[],
  session: ClientSession
): unknown {
  const index = collectionSessionIndexes[property];
  if (index === undefined) {
    throw new Error(`MongoDB operation "${property}" is not supported inside a migration transaction.`);
  }
  return Reflect.apply(value, target, withSession(args, index, session));
}

/** Wrap MongoDB APIs with a fail-closed allowlist of transaction-supported CRUD calls. */
export class MongoSessionDatabase {
  /** Create a session-aware Db facade for migration and schema-history operations. */
  static wrap(database: Db, context: MongoTransactionContext): Db {
    return this.wrapDatabase(database, context);
  }

  private static wrapDatabase(database: Db, context: MongoTransactionContext): Db {
    return new Proxy(database, {
      get(target, property, receiver) {
        if (property === 'client' || property === 's') {
          if (context.activeSession) {
            throw new Error('Access to MongoClient is blocked during a migration transaction.');
          }
          return Reflect.get(target, property, receiver);
        }
        const value = Reflect.get(target, property, receiver) as unknown;
        if (property === 'collection' && typeof value === 'function') {
          return (...args: unknown[]) => {
            const collection = Reflect.apply(value, target, args) as Collection<Document>;
            return MongoSessionDatabase.wrapCollection(collection, context);
          };
        }
        if (typeof value === 'function') {
          return (...args: unknown[]) => {
            const session = context.activeSession;
            return session
              ? invokeWithSession(target, String(property), value, args, session)
              : Reflect.apply(value, target, args);
          };
        }
        return value;
      }
    });
  }

  private static wrapCollection(collection: Collection<Document>, context: MongoTransactionContext): Collection<Document> {
    return new Proxy(collection, {
      get(target, property, receiver) {
        if (property === 'db') {
          return MongoSessionDatabase.wrapDatabase(target.db, context);
        }
        if (property === 'client' || property === 's') {
          if (context.activeSession) {
            throw new Error('Raw MongoDB client internals are blocked during a migration transaction.');
          }
        }
        const value = Reflect.get(target, property, receiver) as unknown;
        if (typeof value === 'function') {
          return (...args: unknown[]) => {
            const session = context.activeSession;
            return session
              ? invokeWithSession(target, String(property), value, args, session)
              : Reflect.apply(value, target, args);
          };
        }
        return value;
      }
    });
  }
}
