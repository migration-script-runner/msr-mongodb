import { assert } from 'chai';
import { it as test } from 'mocha';
import { resolveMongoIntegrationConfig } from '../integration/support/mongodb-test-config.ts';

const safeEnvironment = {
  MSR_MONGODB_TEST_URI: 'mongodb://127.0.0.1:27018',
  MSR_MONGODB_EXPECTED_SERVER_VERSION: '8.0'
};

test('accepts the dedicated loopback integration URI and approved Server line', () => {
  assert.deepEqual(resolveMongoIntegrationConfig(safeEnvironment), {
    uri: 'mongodb://127.0.0.1:27018',
    expectedServerVersion: '8.0',
    expectedTopology: 'standalone',
    databaseNamePrefix: 'msr_mongodb_it'
  });
});

test('accepts only the explicit direct connection used by the isolated replica-set service', () => {
  assert.deepEqual(resolveMongoIntegrationConfig({
    ...safeEnvironment,
    MSR_MONGODB_TEST_URI: 'mongodb://127.0.0.1:27018/?directConnection=true',
    MSR_MONGODB_EXPECTED_TOPOLOGY: 'replicaSet'
  }), {
    uri: 'mongodb://127.0.0.1:27018/?directConnection=true',
    expectedServerVersion: '8.0',
    expectedTopology: 'replicaSet',
    databaseNamePrefix: 'msr_mongodb_it'
  });
});

test('does not fall back to production-style MongoDB environment variables', () => {
  assert.throws(
    () => resolveMongoIntegrationConfig({ MONGODB_URI: 'mongodb+srv://production.example/app' }),
    Error,
    'MSR_MONGODB_TEST_URI is required; no production URI fallback is allowed.'
  );
});

test('rejects non-loopback, credentialed, alternate-port, and URI-option targets', () => {
  const unsafeUris = [
    'mongodb://db.example:27018',
    'mongodb://user:password@127.0.0.1:27018',
    'mongodb://127.0.0.1:27017',
    'mongodb://127.0.0.1:27018/production',
    'mongodb://127.0.0.1:27018/?tls=true',
    'mongodb+srv://127.0.0.1:27018'
  ];

  for (const uri of unsafeUris) {
    assert.throws(
      () => resolveMongoIntegrationConfig({ ...safeEnvironment, MSR_MONGODB_TEST_URI: uri }),
      Error,
      /MSR_MONGODB_TEST_URI/
    );
  }
});

test('rejects Server versions outside the owner-approved 8.0 and 9.0 target lines', () => {
  assert.throws(
    () => resolveMongoIntegrationConfig({ ...safeEnvironment, MSR_MONGODB_EXPECTED_SERVER_VERSION: '7.0' }),
    Error,
    'MSR_MONGODB_EXPECTED_SERVER_VERSION must be 8.0 or 9.0.'
  );
});

test('rejects an unrecognized topology setting', () => {
  assert.throws(
    () => resolveMongoIntegrationConfig({ ...safeEnvironment, MSR_MONGODB_EXPECTED_TOPOLOGY: 'sharded' }),
    Error,
    /must target unauthenticated loopback MongoDB/
  );
});
