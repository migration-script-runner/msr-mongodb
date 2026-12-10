import process from 'node:process';
import { URL } from 'node:url';

const allowedServerVersions = new Set(['8.0', '9.0']);
const allowedHosts = new Set(['127.0.0.1', 'localhost', '[::1]']);

/**
 * Resolve and validate the dedicated integration-test connection settings.
 * Production-style environment variables are intentionally not read.
 *
 * @param {NodeJS.ProcessEnv} env Environment values supplied by the test runner.
 * @returns {{uri: string, expectedServerVersion: string, databaseNamePrefix: string}}
 * @throws {Error} If the URI is missing, remote, credentialed, or otherwise unsafe.
 */
export function resolveMongoIntegrationConfig(env = process.env) {
  const uri = env.MSR_MONGODB_TEST_URI;
  const expectedServerVersion = env.MSR_MONGODB_EXPECTED_SERVER_VERSION;

  if (typeof uri !== 'string' || uri.length === 0) {
    throw new Error('MSR_MONGODB_TEST_URI is required; no production URI fallback is allowed.');
  }

  if (!allowedServerVersions.has(expectedServerVersion)) {
    throw new Error('MSR_MONGODB_EXPECTED_SERVER_VERSION must be 8.0 or 9.0.');
  }

  let parsedUri;
  try {
    parsedUri = new URL(uri);
  } catch {
    throw new Error('MSR_MONGODB_TEST_URI must be a valid local MongoDB URI.');
  }

  const hasLocalHost = allowedHosts.has(parsedUri.hostname);
  const hasExpectedPort = parsedUri.port === '27018';
  const hasNoCredentials = parsedUri.username === '' && parsedUri.password === '';
  const hasNoDatabaseOrOptions = ['', '/'].includes(parsedUri.pathname)
    && parsedUri.search === ''
    && parsedUri.hash === '';

  if (parsedUri.protocol !== 'mongodb:' || !hasLocalHost || !hasExpectedPort
      || !hasNoCredentials || !hasNoDatabaseOrOptions) {
    throw new Error(
      'MSR_MONGODB_TEST_URI must target unauthenticated loopback MongoDB on port 27018, without a database path or URI options.'
    );
  }

  return {
    uri,
    expectedServerVersion,
    databaseNamePrefix: 'msr_mongodb_it'
  };
}
