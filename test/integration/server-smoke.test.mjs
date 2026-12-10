import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { MongoClient } from 'mongodb';
import { createProbeDocument } from './fixtures/probe-document.mjs';
import { resolveMongoIntegrationConfig } from './support/mongodb-test-config.mjs';

const { uri, expectedServerVersion, databaseNamePrefix } = resolveMongoIntegrationConfig();
const client = new MongoClient(uri, {
  directConnection: true,
  serverSelectionTimeoutMS: 8000
});
const runId = randomUUID().replaceAll('-', '');
const databaseName = `${databaseNamePrefix}_${runId}`;
const collectionName = `probe_${runId}`;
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
  const collection = client.db(databaseName).collection(collectionName);

  await collection.insertOne(fixture);
  assert.deepEqual(await collection.findOne({ _id: runId }), fixture);
});
