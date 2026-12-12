import { assert } from 'chai';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import process from 'node:process';
import { after, it as test } from 'mocha';
import { MongoClient, type Document } from 'mongodb';
import { MongoConfig, MongoRunner } from '../../dist/index.js';
import { resolveMongoIntegrationConfig } from './support/mongodb-test-config.ts';

const { uri, expectedServerVersion, databaseNamePrefix } = resolveMongoIntegrationConfig();
const repositoryRoot = resolve(__dirname, '../..');
const runId = randomUUID().replaceAll('-', '');
const databaseName = `${databaseNamePrefix}_adapter_${runId}`;
const disposableDirectories: string[] = [];
const client = new MongoClient(uri, { directConnection: true, serverSelectionTimeoutMS: 8000 });
type StringIdDocument = Document & { _id: string };
type ProbeDocument = StringIdDocument & { version: string };

after(async () => {
  try {
    await client.connect();
    await Promise.all([
      client.db(databaseName).dropDatabase(),
      client.db(`${databaseName}_cli`).dropDatabase(),
      client.db(`${databaseName}_failure`).dropDatabase()
    ]);
  } finally {
    await client.close();
    await Promise.all(disposableDirectories.map((directory) => rm(directory, { recursive: true, force: true })));
  }
});

async function createMigrations(files: Record<string, string>): Promise<string> {
  const directory = await mkdtemp(resolve(tmpdir(), 'msr-mongodb-migrations-'));
  disposableDirectories.push(directory);
  await mkdir(directory, { recursive: true });
  for (const [filename, content] of Object.entries(files)) {
    await writeFile(resolve(directory, filename), content, 'utf8');
  }
  return directory;
}

function createConfig(folder: string, dbName = databaseName): MongoConfig {
  const config = new MongoConfig();
  config.uri = uri;
  config.databaseName = dbName;
  config.folder = folder;
  config.tableName = `schema_version_${runId}`;
  config.beforeMigrateName = null;
  return config;
}

function migrationModule(body: string): string {
  return `Object.defineProperty(exports, '__esModule', { value: true });\nexports.default = class Migration { async up(db) { ${body} } };\n`;
}

test(`runs a migration through the public API on MongoDB Server ${expectedServerVersion}`, async () => {
  const migrations = await createMigrations({
    'V202612110001_create_probe.js': migrationModule(
      `await db.database.collection('adapter_probe').insertOne({ _id: 'api', version: '${expectedServerVersion}' }); return 'inserted API probe';`
    ),
    'V202612110002_second_probe.js': migrationModule(
      `await db.database.collection('adapter_probe').insertOne({ _id: 'second', version: '${expectedServerVersion}' }); return 'inserted second probe';`
    )
  });

  let runner;
  let repeatRunner;
  try {
    runner = await MongoRunner.getInstance({ config: createConfig(migrations) });
    assert.equal(await runner.getHandler().db.checkConnection(), true);
    const result = await runner.migrate();
    assert.equal(result.success, true);
    assert.equal(result.executed.length, 2);

    const verificationClient = new MongoClient(uri, { directConnection: true });
    try {
      await verificationClient.connect();
      const database = verificationClient.db(databaseName);
      const probes = database.collection<ProbeDocument>('adapter_probe');
      assert.deepEqual(await probes.findOne({ _id: 'api' }), {
        _id: 'api',
        version: expectedServerVersion
      });
      assert.deepEqual(await probes.findOne({ _id: 'second' }), {
        _id: 'second',
        version: expectedServerVersion
      });
      const history = await database.collection(`schema_version_${runId}`).find().sort({ timestamp: 1 }).toArray();
      assert.equal(history.length, 2);
      assert.deepEqual(history.map((record) => record.timestamp), [202612110001, 202612110002]);
      assert.deepEqual(history.map((record) => record.name), [
        'V202612110001_create_probe.js',
        'V202612110002_second_probe.js'
      ]);
      assert.equal(history.every((record) => typeof record.checksum === 'string'), true);
      assert.deepEqual(history.map((record) => record.result), [
        'inserted API probe',
        'inserted second probe'
      ]);

      const firstRunDocuments = await probes.find().sort({ _id: 1 }).toArray();
      repeatRunner = await MongoRunner.getInstance({ config: createConfig(migrations) });
      const repeated = await repeatRunner.migrate();
      assert.equal(repeated.success, true);
      assert.deepEqual(repeated.executed, []);

      const documentsAfterRepeat = await probes.find().sort({ _id: 1 }).toArray();
      const historyAfterRepeat = await database.collection(`schema_version_${runId}`)
        .find().sort({ timestamp: 1 }).toArray();
      assert.deepEqual(documentsAfterRepeat, firstRunDocuments);
      assert.deepEqual(historyAfterRepeat, history);
    } finally {
      await verificationClient.close();
    }
  } finally {
    try {
      await repeatRunner?.close();
    } finally {
      await runner?.close();
    }
  }
});

test(`runs the packaged CLI against the isolated MongoDB Server ${expectedServerVersion}`, async () => {
  const cliDatabase = `${databaseName}_cli`;
  const migrations = await createMigrations({
    'V202612110002_cli_probe.js': migrationModule(
      `await db.database.collection('cli_probe').insertOne({ _id: 'cli' }); return 'inserted CLI probe';`
    )
  });
  const env = {
    ...process.env,
    MSR_MONGODB_URI: uri,
    MSR_MONGODB_DATABASE_NAME: cliDatabase,
    MONGODB_URI: 'mongodb://invalid.production.example:27017',
    MSR_MONGODB_TEST_URI: uri
  };
  const output = spawnSync(process.execPath, [
    resolve(repositoryRoot, 'dist/cli.js'),
    'migrate',
    '--folder', migrations,
    '--table-name', `schema_version_${runId}`,
    '--uri', uri,
    '--database-name', cliDatabase
  ], { cwd: repositoryRoot, env, encoding: 'utf8', timeout: 30000 });

  assert.equal(output.status, 0, `${output.stdout}\n${output.stderr}`);
  const verificationClient = new MongoClient(uri, { directConnection: true });
  try {
    await verificationClient.connect();
    assert.deepEqual(await verificationClient.db(cliDatabase).collection<StringIdDocument>('cli_probe').findOne({ _id: 'cli' }), {
      _id: 'cli'
    });
    assert.equal(await verificationClient.db(cliDatabase).collection(`schema_version_${runId}`).countDocuments(), 1);
  } finally {
    await verificationClient.db(cliDatabase).dropDatabase();
    await verificationClient.close();
  }
});

test('records no history after a failed migration and leaves partial non-transactional writes visible', async () => {
  const migrations = await createMigrations({
    'V202612110003_failure.js': migrationModule(
      `await db.database.collection('partial_effect').insertOne({ _id: 'written' }); throw new Error('intentional integration failure');`
    )
  });
  const failingDatabaseName = `${databaseName}_failure`;
  const runner = await MongoRunner.getInstance({ config: createConfig(migrations, failingDatabaseName) });

  try {
    const result = await runner.migrate();
    assert.equal(result.success, false);
  } catch (error) {
    assert.match(String(error), /intentional integration failure/);
  }

  const verificationClient = new MongoClient(uri, { directConnection: true });
  try {
    await verificationClient.connect();
    const database = verificationClient.db(failingDatabaseName);
    assert.deepEqual(await database.collection<StringIdDocument>('partial_effect').findOne({ _id: 'written' }), { _id: 'written' });
    assert.equal(await database.collection(`schema_version_${runId}`).countDocuments(), 0);
  } finally {
    await verificationClient.db(failingDatabaseName).dropDatabase();
    await verificationClient.close();
  }
});

test('reports connection failure without exposing credentials from its URI', async () => {
  const config = createConfig(resolve(repositoryRoot, 'test/integration/fixtures/empty-migrations'));
  config.uri = 'mongodb://test-user:test-password@127.0.0.1:1/?directConnection=true&serverSelectionTimeoutMS=300';
  const connectionError = await MongoRunner.getInstance({ config }).then(
    () => undefined,
    (error: unknown) => error
  );
  assert.instanceOf(connectionError, Error);
  if (connectionError instanceof Error) {
    assert.match(connectionError.message, /Could not connect to MongoDB/);
    assert.equal(connectionError.message.includes('test-password'), false);
  }
});

test('test configuration rejects a non-loopback URI even if a production URI is present', () => {
  assert.throws(() => resolveMongoIntegrationConfig({
    MSR_MONGODB_TEST_URI: 'mongodb://production.example:27017',
    MSR_MONGODB_EXPECTED_SERVER_VERSION: expectedServerVersion,
    MONGODB_URI: uri
  }), /must target unauthenticated loopback MongoDB/);
});
