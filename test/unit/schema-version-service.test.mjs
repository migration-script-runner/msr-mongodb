import assert from 'node:assert/strict';
import test from 'node:test';
import { MongoServerError } from 'mongodb';
import { SchemaVersionService } from '../../dist/service/SchemaVersionService.js';

function createDatabase(overrides = {}) {
  return {
    collection: () => ({}),
    listCollections: () => ({ hasNext: async () => false }),
    createCollection: async () => ({}),
    ...overrides
  };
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

  await assert.rejects(service.createTable('schema_versions'), (error) => error === failure);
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
