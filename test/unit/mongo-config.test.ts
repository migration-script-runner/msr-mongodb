import { assert } from 'chai';
import { it as test } from 'mocha';
import process from 'node:process';
import {
  BackupMode,
  DuplicateTimestampMode,
  IsolationLevel,
  RollbackStrategy,
  TransactionMode
} from '@migration-script-runner/core';
import { MongoConfig, MongoConfigLoader } from '../../dist/index.js';
import { assertSupportedMongoConfig } from '../../dist/model/MongoConfig.js';

function validConfig() {
  const config = new MongoConfig();
  config.uri = 'mongodb://127.0.0.1:27018';
  config.databaseName = 'test_database';
  return config;
}

test('MongoConfig selects safe non-transactional adapter defaults', () => {
  const config = new MongoConfig();
  assert.equal(config.transaction.mode, TransactionMode.NONE);
  assert.isUndefined(config.transaction.isolation);
  assert.equal(config.rollbackStrategy, RollbackStrategy.NONE);
  assert.equal(config.backupMode, BackupMode.MANUAL);
  assert.equal(config.locking.enabled, false);
  assert.equal(config.duplicateTimestampMode, DuplicateTimestampMode.ERROR);
});

test('MongoConfigLoader reads only explicit MSR MongoDB variables', () => {
  const loader = new MongoConfigLoader();
  const config = validConfig();
  const previousUri = process.env.MSR_MONGODB_URI;
  const previousDatabase = process.env.MSR_MONGODB_DATABASE_NAME;
  const previousFallback = process.env.MONGODB_URI;
  try {
    process.env.MSR_MONGODB_URI = 'mongodb://127.0.0.1:27018';
    process.env.MSR_MONGODB_DATABASE_NAME = 'from_environment';
    process.env.MONGODB_URI = 'mongodb://should-not-be-read';
    loader.applyEnvironmentVariables(config);
    assert.equal(config.uri, 'mongodb://127.0.0.1:27018');
    assert.equal(config.databaseName, 'from_environment');
  } finally {
    if (previousUri === undefined) delete process.env.MSR_MONGODB_URI;
    else process.env.MSR_MONGODB_URI = previousUri;
    if (previousDatabase === undefined) delete process.env.MSR_MONGODB_DATABASE_NAME;
    else process.env.MSR_MONGODB_DATABASE_NAME = previousDatabase;
    if (previousFallback === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = previousFallback;
  }
});

test('MongoConfig rejects missing connection settings with specific type errors', () => {
  const config = new MongoConfig();
  assert.throws(() => assertSupportedMongoConfig(config), TypeError, /MongoDB URI is required/);
  config.uri = 'mongodb://localhost';
  assert.throws(() => assertSupportedMongoConfig(config), TypeError, /database name is required/);
});

test('MongoConfig accepts per-migration and rejects unsupported transaction, backup, rollback, and locking modes', () => {
  const config = validConfig();
  config.transaction.mode = TransactionMode.PER_MIGRATION;
  assert.doesNotThrow(() => assertSupportedMongoConfig(config));

  config.transaction.mode = TransactionMode.PER_BATCH;
  assert.throws(() => assertSupportedMongoConfig(config), Error, /supports only PER_MIGRATION/);

  config.transaction.mode = TransactionMode.PER_MIGRATION;
  config.transaction.isolation = IsolationLevel.SERIALIZABLE;
  assert.throws(() => assertSupportedMongoConfig(config), Error, /Leave transaction\.isolation undefined/);
  config.transaction.isolation = undefined;

  config.transaction.mode = TransactionMode.NONE;
  config.rollbackStrategy = RollbackStrategy.BACKUP;
  assert.throws(() => assertSupportedMongoConfig(config), Error, /backup and rollback are not supported/);

  config.rollbackStrategy = RollbackStrategy.NONE;
  config.backupMode = BackupMode.FULL;
  assert.throws(() => assertSupportedMongoConfig(config), Error, /backup and rollback are not supported/);

  config.backupMode = BackupMode.MANUAL;
  config.locking.enabled = true;
  assert.throws(() => assertSupportedMongoConfig(config), Error, /distributed locking is not implemented/);
});

test('MongoConfig accepts explicit supported settings', () => {
  assert.doesNotThrow(() => assertSupportedMongoConfig(validConfig()));
});
