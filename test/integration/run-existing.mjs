import console from 'node:console';
import process from 'node:process';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const supportedVersions = new Set(['8.0', '9.0']);
const [serverVersion, ...extraArguments] = process.argv.slice(2);

if (!supportedVersions.has(serverVersion) || extraArguments.length > 0) {
  console.error('Usage: npm run test:integration:run -- <8.0|9.0>');
  process.exitCode = 2;
} else {
  const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  const integrationTests = [
    resolve(repositoryRoot, 'test/integration/server-smoke.test.mjs'),
    resolve(repositoryRoot, 'test/integration/adapter-migration.test.mjs')
  ];
  const env = {
    ...process.env,
    MSR_MONGODB_TEST_URI: 'mongodb://127.0.0.1:27018',
    MSR_MONGODB_URI: 'mongodb://127.0.0.1:27018',
    MSR_MONGODB_EXPECTED_SERVER_VERSION: serverVersion
  };
  const result = spawnSync(process.execPath, ['--test', ...integrationTests], {
    cwd: repositoryRoot,
    env,
    stdio: 'inherit'
  });

  if (result.error) {
    console.error(result.error.message);
    process.exitCode = 1;
  } else {
    process.exitCode = result.status ?? 1;
  }
}
