import { assert } from 'chai';
import { it as test } from 'mocha';
import type { ClientSession, MongoClient } from 'mongodb';
import { MongoTransactionContext } from '../../dist/service/MongoTransactionContext.js';
import { MongoTransactionProvider } from '../../dist/service/MongoTransactionProvider.js';

function fakeSession(inTransaction = true) {
  const calls = { started: 0, committed: 0, aborted: 0, ended: 0 };
  const session = {
    startTransaction() { calls.started += 1; },
    async commitTransaction() { calls.committed += 1; },
    async abortTransaction() { calls.aborted += 1; },
    async endSession() { calls.ended += 1; },
    inTransaction: () => inTransaction
  } as unknown as ClientSession;
  return { session, calls };
}

test('MongoTransactionProvider shares a session and ends it after commit', async () => {
  const context = new MongoTransactionContext();
  const { session, calls } = fakeSession();
  const client = { startSession: () => session } as unknown as MongoClient;
  const provider = new MongoTransactionProvider(client, context);

  await provider.begin();
  assert.equal(calls.started, 1);
  assert.equal(context.activeSession, session);
  await provider.commit();

  assert.equal(calls.committed, 1);
  assert.equal(calls.ended, 1);
  assert.isUndefined(context.activeSession);
});

test('MongoTransactionProvider aborts and releases an active session on rollback', async () => {
  const context = new MongoTransactionContext();
  const { session, calls } = fakeSession();
  const provider = new MongoTransactionProvider({ startSession: () => session } as unknown as MongoClient, context);

  await provider.begin();
  await provider.rollback();
  assert.equal(calls.aborted, 1);
  assert.equal(calls.ended, 1);
  assert.isUndefined(context.activeSession);
});

test('MongoTransactionProvider skips abort when MongoDB already ended the transaction', async () => {
  const context = new MongoTransactionContext();
  const { session, calls } = fakeSession(false);
  const provider = new MongoTransactionProvider({ startSession: () => session } as unknown as MongoClient, context);

  await provider.begin();
  await provider.rollback();
  assert.equal(calls.aborted, 0);
  assert.equal(calls.ended, 1);
});

test('MongoTransactionProvider rejects invalid lifecycle calls and clears failed begin sessions', async () => {
  const context = new MongoTransactionContext();
  const { session } = fakeSession();
  const provider = new MongoTransactionProvider({ startSession: () => session } as unknown as MongoClient, context);

  await provider.commit().then(
    () => assert.fail('Expected commit without a transaction to fail.'),
    (error: unknown) => assert.match(String(error), /No active MongoDB migration transaction/)
  );
  await provider.rollback().then(
    () => assert.fail('Expected rollback without a transaction to fail.'),
    (error: unknown) => assert.match(String(error), /No active MongoDB migration transaction/)
  );
  await provider.begin();
  await provider.begin().then(
    () => assert.fail('Expected overlapping begin to fail.'),
    (error: unknown) => assert.match(String(error), /already active/)
  );
  await provider.rollback();
});

test('MongoTransactionProvider releases a session when MongoDB cannot start the transaction', async () => {
  const context = new MongoTransactionContext();
  let ended = 0;
  const session = {
    startTransaction() { throw new Error('start failed'); },
    async endSession() { ended += 1; }
  } as unknown as ClientSession;
  const provider = new MongoTransactionProvider({ startSession: () => session } as unknown as MongoClient, context);

  await provider.begin().then(
    () => assert.fail('Expected transaction start to fail.'),
    (error: unknown) => assert.match(String(error), /start failed/)
  );
  assert.equal(ended, 1);
  assert.isUndefined(context.activeSession);
});

test('MongoTransactionProvider runTransaction commits successful callback work', async () => {
  const context = new MongoTransactionContext();
  const { session, calls } = fakeSession();
  const provider = new MongoTransactionProvider({ startSession: () => session } as unknown as MongoClient, context);
  const result = await provider.runTransaction(async (active) => {
    assert.equal(active, session);
    return 'done';
  });

  assert.equal(result, 'done');
  assert.equal(calls.committed, 1);
  assert.equal(calls.ended, 1);
});

test('MongoTransactionProvider runTransaction rolls back callback failures', async () => {
  const context = new MongoTransactionContext();
  const { session, calls } = fakeSession();
  const provider = new MongoTransactionProvider({ startSession: () => session } as unknown as MongoClient, context);

  await provider.runTransaction(async () => { throw new Error('callback failed'); }).then(
    () => assert.fail('Expected callback failure to propagate.'),
    (error: unknown) => assert.match(String(error), /callback failed/)
  );
  assert.equal(calls.aborted, 1);
  assert.equal(calls.ended, 1);
});

test('MongoTransactionContext only clears the session that it owns', () => {
  const context = new MongoTransactionContext();
  const { session: first } = fakeSession();
  const { session: other } = fakeSession();
  context.activate(first);
  context.clear(other);
  assert.equal(context.activeSession, first);
  assert.throws(() => context.activate(other), Error, /already active/);
  context.clear(first);
  assert.isUndefined(context.activeSession);
});
