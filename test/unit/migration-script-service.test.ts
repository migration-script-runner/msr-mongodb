import { assert } from 'chai';
import { it as test } from 'mocha';
import type { Collection, Db, Document, Filter } from 'mongodb';
import { MigrationScriptService } from '../../dist/service/MigrationScriptService.js';

test('MigrationScriptService persists optional migration metadata and removes by timestamp', async () => {
  const operations: Array<{ operation: 'insert' | 'delete'; value: Document | Filter<Document> }> = [];
  const collection = Object.assign(Object.create(null), {
    insertOne: async (record: Document) => { operations.push({ operation: 'insert', value: record }); },
    deleteOne: async (filter: Filter<Document>) => { operations.push({ operation: 'delete', value: filter }); }
  }) as Collection<Document>;
  const database = Object.assign(Object.create(null), {
    collection: (name: string) => {
      assert.equal(name, 'schema_versions');
      return collection;
    }
  }) as Db;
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
