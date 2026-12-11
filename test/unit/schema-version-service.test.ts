import { assert } from 'chai';
import { it as test } from 'mocha';
import { MongoServerError } from 'mongodb';
import type { Db } from 'mongodb';
import { SchemaVersionService } from '../../dist/service/SchemaVersionService.js';

interface DatabaseOverrides {
  collection?: () => unknown;
  listCollections?: () => { hasNext: () => Promise<boolean> };
  createCollection?: () => Promise<unknown>;
}

function createDatabase(overrides: DatabaseOverrides = {}): Db {
  return Object.assign(Object.create(null), {
    collection: () => ({}),
    listCollections: () => ({ hasNext: async () => false }),
    createCollection: async () => ({}),
    ...overrides
  }) as Db;
}

test('SchemaVersionService treats an existing history collection as already created', async () => {
  const duplicateCollectionError = new MongoServerError({ ok: 0, code: 48, errmsg: 'NamespaceExists' });
  const database = createDatabase({
    createCollection: async () => { throw duplicateCollectionError; }
  });
  const service = new SchemaVersionService(database, 'schema_versions');

  assert.equal(await service.createTable('schema_versions'), false);
});

test('SchemaVersionService rethrows errors other than duplicate collection creation', async () => {
  const failure = new MongoServerError({ ok: 0, code: 13, errmsg: 'Unauthorized' });
  const database = createDatabase({
    createCollection: async () => { throw failure; }
  });
  const service = new SchemaVersionService(database, 'schema_versions');

  await service.createTable('schema_versions').then(
    () => assert.fail('Expected collection creation to reject.'),
    (error: unknown) => assert.equal(error, failure)
  );
});

test('SchemaVersionService reports an absent history collection without reading indexes', async () => {
  let collectionCalls = 0;
  const database = createDatabase({
    collection: () => {
      collectionCalls += 1;
      return {};
    },
    listCollections: () => ({ hasNext: async () => false })
  });
  const service = new SchemaVersionService(database, 'schema_versions');

  assert.equal(await service.validateTable('schema_versions'), false);
  assert.equal(collectionCalls, 1);
});
