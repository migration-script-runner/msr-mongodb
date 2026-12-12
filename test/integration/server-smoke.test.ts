import { assert } from 'chai';
import { randomUUID } from 'node:crypto';
import { after, before, it as test } from 'mocha';
import { MongoClient, type Document } from 'mongodb';
import process from 'node:process';
import { MongoRunner } from '../../dist/index.js';
import { createProbeDocument } from './fixtures/probe-document.ts';
import { resolveMongoIntegrationConfig } from './support/mongodb-test-config.ts';

const { uri, expectedServerVersion, databaseNamePrefix } = resolveMongoIntegrationConfig();
const client = new MongoClient(uri, {
  directConnection: true,
  serverSelectionTimeoutMS: 8000
});
const runId = randomUUID().replaceAll('-', '');
const databaseName = `${databaseNamePrefix}_${runId}`;
const collectionName = `probe_${runId}`;
type SmokeDocument = Document & { _id: string; purpose: string; serverVersion: string };
let isConnected = false;

before(async () => {
  await client.connect();
  isConnected = true;
  const buildInfo = await client.db('admin').command({ buildInfo: 1 });
  const actualVersion = String(buildInfo.version).split('.').slice(0, 2).join('.');
  assert.equal(actualVersion, expectedServerVersion);
});

after(async () => {
  try {
    if (isConnected) {
      await client.db(databaseName).dropDatabase();
    }
  } finally {
    await client.close();
  }
});

test(`connects to isolated MongoDB Server ${expectedServerVersion} and round-trips a fixture`, async () => {
  const fixture = createProbeDocument(runId, expectedServerVersion);
  const collection = client.db(databaseName).collection<SmokeDocument>(collectionName);

  await collection.insertOne(fixture);
  assert.deepEqual(await collection.findOne({ _id: runId }), fixture);
});

test('creates a runner from the default typed config and explicit test environment', async () => {
  const previousUri = process.env.MSR_MONGODB_URI;
  const previousDatabaseName = process.env.MSR_MONGODB_DATABASE_NAME;
  process.env.MSR_MONGODB_URI = uri;
  process.env.MSR_MONGODB_DATABASE_NAME = databaseName;

  let runner: MongoRunner | undefined;
  try {
    runner = await MongoRunner.getInstance();
    assert.equal(await runner.getHandler().db.checkConnection(), true);
    assert.equal(runner.getHandler().getName(), 'MSR MongoDB Runner');
  } finally {
    try {
      await runner?.close();
    } finally {
      if (previousUri === undefined) {
        delete process.env.MSR_MONGODB_URI;
      } else {
        process.env.MSR_MONGODB_URI = previousUri;
      }
      if (previousDatabaseName === undefined) {
        delete process.env.MSR_MONGODB_DATABASE_NAME;
      } else {
        process.env.MSR_MONGODB_DATABASE_NAME = previousDatabaseName;
      }
    }
  }
});
