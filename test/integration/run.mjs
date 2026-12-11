import console from 'node:console';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const targets = new Map([
  ['8.0', { profile: 'mongo8', service: 'mongo8' }],
  ['9.0', { profile: 'mongo9', service: 'mongo9' }]
]);
const [requestedVersion = 'both', ...extraArguments] = process.argv.slice(2);

if (extraArguments.length > 0 || (requestedVersion !== 'both' && !targets.has(requestedVersion))) {
  console.error('Usage: npm run test:integration [-- <8.0|9.0|both>]');
  process.exitCode = 2;
} else {
  const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  const composeFile = resolve(repositoryRoot, 'docker-compose.integration.yml');
  const runExistingScript = resolve(repositoryRoot, 'test/integration/run-existing.mjs');
  const versions = requestedVersion === 'both' ? [...targets.keys()] : [requestedVersion];

  for (const version of versions) {
    const target = targets.get(version);
    const projectName = `msr-mongo-it-${version.replace('.', '')}-${randomUUID().slice(0, 8)}`;
    const composeArguments = [
      'compose',
      '--file', composeFile,
      '--project-name', projectName,
      '--profile', target.profile
    ];
    let failure;

    try {
      console.log(`Starting pinned MongoDB Server ${version} integration service.`);
      const start = spawnSync('docker', [
        ...composeArguments,
        'up', '--detach', '--wait', '--wait-timeout', '90', target.service
      ], { cwd: repositoryRoot, stdio: 'inherit' });

      if (start.error || start.status !== 0) {
        throw new Error(start.error?.message ?? `Docker Compose failed to start MongoDB Server ${version}.`);
      }

      const tests = spawnSync(process.execPath, [runExistingScript, version], {
        cwd: repositoryRoot,
        env: process.env,
        stdio: 'inherit'
      });

      if (tests.error || tests.status !== 0) {
        throw new Error(tests.error?.message ?? `MongoDB Server ${version} integration tests failed.`);
      }
    } catch (error) {
      failure = error;
      console.error(`MongoDB Server ${version} diagnostics:`);
      spawnSync('docker', [...composeArguments, 'logs', '--no-color', target.service], {
        cwd: repositoryRoot,
        stdio: 'inherit'
      });
    } finally {
      const cleanup = spawnSync('docker', [...composeArguments, 'down', '--volumes', '--remove-orphans'], {
        cwd: repositoryRoot,
        stdio: 'inherit'
      });

      if (cleanup.error || cleanup.status !== 0) {
        const cleanupMessage = cleanup.error?.message ?? `Docker Compose cleanup failed for MongoDB Server ${version}.`;
        if (failure) {
          console.error(cleanupMessage);
        } else {
          failure = new Error(cleanupMessage);
        }
      }
    }

    if (failure) {
      console.error(failure.message);
      process.exitCode = 1;
      break;
    }
  }
}
