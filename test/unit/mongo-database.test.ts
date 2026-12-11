import { assert } from 'chai';
import { MongoClient, type Db, type Document } from 'mongodb';
import { it as test } from 'mocha';
import { MongoDatabase } from '../../dist/service/MongoDatabase.js';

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
