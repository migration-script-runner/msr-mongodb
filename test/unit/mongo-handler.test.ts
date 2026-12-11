import { assert } from 'chai';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it as test } from 'mocha';
import { MongoClient } from 'mongodb';
import { MongoConfig } from '../../dist/model/MongoConfig.js';
import { MongoHandler } from '../../dist/service/MongoHandler.js';

const packageJson = JSON.parse(readFileSync(resolve(__dirname, '../../package.json'), 'utf8')) as { version: string };

test('MongoHandler returns the standard adapter runner name', () => {
  const handler = Object.create(MongoHandler.prototype);

  assert.equal(handler.getName(), 'MSR MongoDB Runner');
});

test('MongoHandler reports the package manifest version', () => {
  const handler = Object.create(MongoHandler.prototype);

  assert.equal(handler.getVersion(), packageJson.version);
});

test('MongoHandler hides connection and client cleanup failures', async () => {
  const originalConnect = MongoClient.prototype.connect;
  const originalClose = MongoClient.prototype.close;
  MongoClient.prototype.connect = async function (): Promise<MongoClient> {
    throw new Error('test connection failure');
  };
  MongoClient.prototype.close = async function (): Promise<void> {
    throw new Error('test cleanup failure');
  };

  const config = new MongoConfig();
  config.uri = 'mongodb://127.0.0.1:27018';
  config.databaseName = 'unit_test';

  try {
    await MongoHandler.getInstance(config).then(
      () => assert.fail('Expected MongoHandler initialization to reject'),
      (error: unknown) => {
        assert.instanceOf(error, Error);
        assert.equal((error as Error).message, 'Could not connect to MongoDB. Check the URI, database name, network access, and credentials.');
        assert.notInclude((error as Error).message, config.uri);
      }
    );
  } finally {
    MongoClient.prototype.connect = originalConnect;
    MongoClient.prototype.close = originalClose;
  }
});
