import assert from 'node:assert/strict';
import test from 'node:test';
import { MigrationScriptService } from '../../dist/service/MigrationScriptService.js';

test('MigrationScriptService persists optional migration metadata and removes by timestamp', async () => {
  const operations = [];
  const collection = {
    insertOne: async (record) => operations.push({ operation: 'insert', value: record }),
    deleteOne: async (filter) => operations.push({ operation: 'delete', value: filter })
  };
  const database = { collection: (name) => {
    assert.equal(name, 'schema_versions');
    return collection;
  } };
  const service = new MigrationScriptService(database, 'schema_versions');

  await service.save({
    timestamp: 202612110801,
    name: 'V202612110801_add_collection.js',
    startedAt: 100,
    finishedAt: 150,
    username: 'tester',
    result: 'created collection',
    checksum: 'sha256:abc123',
    dryRun: true
  });
  await service.remove(202612110801);

  assert.deepEqual(operations, [
    {
      operation: 'insert',
      value: {
        _id: 202612110801,
        name: 'V202612110801_add_collection.js',
        timestamp: 202612110801,
        startedAt: 100,
        finishedAt: 150,
        username: 'tester',
        result: 'created collection',
        checksum: 'sha256:abc123',
        dryRun: true
      }
    },
    { operation: 'delete', value: { _id: 202612110801 } }
  ]);
});
