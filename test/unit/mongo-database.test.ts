import { assert } from 'chai';
import { MongoClient, type ClientSession, type Db, type Document } from 'mongodb';
import { it as test } from 'mocha';
import { MongoDatabase } from '../../dist/service/MongoDatabase.js';
import type { MongoTransactionProvider } from '../../dist/service/MongoTransactionProvider.js';

function createClient(close: () => Promise<void>): MongoClient {
  const client = Object.create(MongoClient.prototype) as MongoClient;
  client.close = close;
  return client;
}

function createDatabase(command: Db['command']): Db {
  const database = Object.create(null) as Db;
  database.command = command;
  return database;
}

test('MongoDatabase.checkConnection returns true after a successful ping', async () => {
  const client = createClient(async () => undefined);
  const database = new MongoDatabase(client, createDatabase(async (command) => ({ ok: command.ping } as Document)));
  assert.equal(await database.checkConnection(), true);
});

test('MongoDatabase.checkConnection returns false when ping fails', async () => {
  const client = createClient(async () => undefined);
  const database = new MongoDatabase(client, createDatabase(async () => { throw new Error('network error'); }));
  assert.equal(await database.checkConnection(), false);
});

test('MongoDatabase.close closes its owned client only once', async () => {
  let closeCalls = 0;
  const client = createClient(async () => { closeCalls += 1; });
  const database = new MongoDatabase(client, createDatabase(async () => ({ ok: 1 } as Document)));
  await database.close();
  await database.close();
  assert.equal(closeCalls, 1);
});

test('MongoDatabase.runTransaction delegates the callback to the adapter provider', async () => {
  const session = {} as ClientSession;
  const provider = {
    runTransaction: async <T>(callback: (active: ClientSession) => Promise<T>) => callback(session)
  } as unknown as MongoTransactionProvider;
  const database = new MongoDatabase(
    createClient(async () => undefined),
    createDatabase(async () => ({ ok: 1 } as Document)),
    provider
  );

  const result = await database.runTransaction(async (active) => {
    assert.equal(active, session);
    return 'transaction result';
  });
  assert.equal(result, 'transaction result');
});

test('MongoDatabase.runTransaction explains when transaction support is not configured', async () => {
  const database = new MongoDatabase(
    createClient(async () => undefined),
    createDatabase(async () => ({ ok: 1 } as Document))
  );
  await database.runTransaction(async () => 'unused').then(
    () => assert.fail('Expected an unconfigured transaction to fail.'),
    (error: unknown) => assert.match(String(error), /require transaction\.mode PER_MIGRATION and a replica set/)
  );
});
