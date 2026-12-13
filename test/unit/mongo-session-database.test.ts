import { assert } from 'chai';
import { it as test } from 'mocha';
import type { ClientSession, Collection, Db, Document } from 'mongodb';
import { MongoSessionDatabase } from '../../dist/service/MongoSessionDatabase.js';
import { MongoTransactionContext } from '../../dist/service/MongoTransactionContext.js';

function sessionStub(): ClientSession {
  return {} as ClientSession;
}

function setup() {
  const session = sessionStub();
  const context = new MongoTransactionContext();
  const seen: unknown[] = [];
  const collectionTarget = {
    insertOne: (_document: Document, options?: object) => { seen.push(options); return options; },
    findOne: (_filter: Document, options?: object) => { seen.push(options); return options; },
    watch: () => undefined,
    collectionName: 'items',
    db: undefined as Db | undefined
  };
  const collection = collectionTarget as unknown as Collection<Document>;
  const database = {
    collection: () => collection,
    command: (_command: Document, options?: object) => { seen.push(options); return options; },
    admin: () => ({}),
    client: {},
    s: {},
    databaseName: 'test_database'
  } as unknown as Db;
  Object.defineProperty(collectionTarget, 'db', { value: database });
  context.activate(session);
  const wrapped = MongoSessionDatabase.wrap(database, context);
  return { context, database, wrapped, collection, seen, session };
}

test('MongoSessionDatabase adds its session to collection operations with and without options', () => {
  const { wrapped, seen, session } = setup();
  wrapped.collection('items').insertOne({});
  wrapped.collection('items').findOne({}, { projection: { _id: 1 } });
  assert.equal((seen[0] as { session: ClientSession }).session, session);
  assert.equal((seen[1] as { session: ClientSession }).session, session);
  assert.deepEqual(seen[1], { projection: { _id: 1 }, session });
});

test('MongoSessionDatabase accepts the active session and rejects a conflicting session', () => {
  const { wrapped, session } = setup();
  assert.equal(wrapped.databaseName, 'test_database');
  assert.equal(wrapped.collection('items').collectionName, 'items');
  assert.doesNotThrow(() => wrapped.collection('items').findOne({}, { session }));
  assert.throws(
    () => wrapped.collection('items').findOne({}, { session: sessionStub() }),
    Error,
    /must use the adapter-managed transaction session/
  );
});

test('MongoSessionDatabase rejects malformed options and unsupported transactional operations', () => {
  const { wrapped } = setup();
  assert.throws(
    () => wrapped.collection('items').insertOne({}, 'invalid' as never),
    Error,
    /cannot be safely enlisted/
  );
  assert.throws(() => wrapped.collection('items').watch(), Error, /not supported inside a migration transaction/);
  assert.throws(() => wrapped.admin(), Error, /not supported inside a migration transaction/);
});

test('MongoSessionDatabase blocks raw client access and wraps collection database access', async () => {
  const { wrapped, collection, session, seen, database } = setup();
  assert.throws(() => wrapped.client, Error, /Access to MongoClient is blocked/);
  assert.throws(() => Reflect.get(wrapped, 's'), Error, /Access to MongoClient is blocked/);
  assert.throws(() => Reflect.get(wrapped.collection('items'), 's'), Error, /Raw MongoDB client internals are blocked/);

  const wrappedCollection = wrapped.collection('items');
  assert.isDefined(wrappedCollection.db);
  assert.throws(() => wrappedCollection.db.client, Error, /Access to MongoClient is blocked/);
  await wrapped.command({ ping: 1 });
  assert.equal((seen[0] as { session: ClientSession }).session, session);
  assert.equal(collection.db, database);
});

test('MongoSessionDatabase delegates operations without an active transaction', () => {
  const { context, database, collection, seen } = setup();
  context.clear(context.activeSession as ClientSession);
  const wrapped = MongoSessionDatabase.wrap(database, context);
  wrapped.collection('items').insertOne({});
  assert.isUndefined(seen[0]);
  assert.isDefined(wrapped.collection('items').db);
  assert.isDefined(wrapped.client);
  assert.isDefined(collection);
});
