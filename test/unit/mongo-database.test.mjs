import assert from 'node:assert/strict';
import test from 'node:test';
import { MongoDatabase } from '../../dist/service/MongoDatabase.js';

test('MongoDatabase.checkConnection returns true after a successful ping', async () => {
  const database = new MongoDatabase(
    { close: async () => undefined },
    { command: async (command) => ({ ok: command.ping }) }
  );
  assert.equal(await database.checkConnection(), true);
});

test('MongoDatabase.checkConnection returns false when ping fails', async () => {
  const database = new MongoDatabase(
    { close: async () => undefined },
    { command: async () => { throw new Error('network error'); } }
  );
  assert.equal(await database.checkConnection(), false);
});

test('MongoDatabase.close closes its owned client only once', async () => {
  let closeCalls = 0;
  const database = new MongoDatabase(
    { close: async () => { closeCalls += 1; } },
    { command: async () => ({ ok: 1 }) }
  );
  await database.close();
  await database.close();
  assert.equal(closeCalls, 1);
});
