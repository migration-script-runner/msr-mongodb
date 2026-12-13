import console from 'node:console';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const targets = new Map([
  ['8.0-standalone', { version: '8.0', topology: 'standalone', profile: 'mongo8', service: 'mongo8' }],
  ['9.0-standalone', { version: '9.0', topology: 'standalone', profile: 'mongo9', service: 'mongo9' }],
  ['8.0-replicaSet', { version: '8.0', topology: 'replicaSet', profile: 'mongo8-replica', service: 'mongo8-replica' }],
  ['9.0-replicaSet', { version: '9.0', topology: 'replicaSet', profile: 'mongo9-replica', service: 'mongo9-replica' }]
]);
const [requestedTarget = 'both', ...extraArguments] = process.argv.slice(2);

if (extraArguments.length > 0 || (requestedTarget !== 'both' && !targets.has(requestedTarget))) {
  console.error('Usage: npm run test:integration [-- <8.0-standalone|9.0-standalone|8.0-replicaSet|9.0-replicaSet|both>]');
  process.exitCode = 2;
} else {
  const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  const composeFile = resolve(repositoryRoot, 'docker-compose.integration.yml');
  const targetNames = requestedTarget === 'both' ? [...targets.keys()] : [requestedTarget];

  for (const targetName of targetNames) {
    const target = targets.get(targetName);
    const projectName = `msr-mongo-it-${targetName.replace(/[^a-z0-9]/gi, '').toLowerCase()}-${randomUUID().slice(0, 8)}`;
    const composeArguments = [
      'compose',
      '--file', composeFile,
      '--project-name', projectName,
      '--profile', target.profile
    ];
    let failure;

    try {
      console.log(`Starting pinned MongoDB Server ${target.version} (${target.topology}) integration service.`);
      const start = spawnSync('docker', [
        ...composeArguments,
        'up', '--detach', '--wait', '--wait-timeout', '90', target.service
      ], { cwd: repositoryRoot, stdio: 'inherit' });

      if (start.error || start.status !== 0) {
        throw new Error(start.error?.message ?? `Docker Compose failed to start MongoDB Server ${target.version} (${target.topology}).`);
      }

      const tests = spawnSync('npm', ['run', 'test:integration:run', '--', target.version, target.topology], {
        cwd: repositoryRoot,
        env: process.env,
        stdio: 'inherit'
      });

      if (tests.error || tests.status !== 0) {
        throw new Error(tests.error?.message ?? `MongoDB Server ${target.version} (${target.topology}) integration tests failed.`);
      }
    } catch (error) {
      failure = error;
      console.error(`MongoDB Server ${target.version} (${target.topology}) diagnostics:`);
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
        const cleanupMessage = cleanup.error?.message ?? `Docker Compose cleanup failed for MongoDB Server ${target.version} (${target.topology}).`;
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
