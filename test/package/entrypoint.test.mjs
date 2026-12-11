import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { URL } from 'node:url';
import test from 'node:test';

const packageJson = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));

test('built package resolves through its public self-reference', async () => {
  const entrypoint = await import('@migration-script-runner/mongodb');
  assert.equal(typeof entrypoint, 'object');
  assert.equal(typeof entrypoint.MongoRunner.getInstance, 'function');
  assert.equal(typeof entrypoint.MongoConfigLoader, 'function');
  await readFile(new URL(`../../${packageJson.exports['.'].require}`, import.meta.url), 'utf8');
  await readFile(new URL(`../../${packageJson.exports['.'].types}`, import.meta.url), 'utf8');
  await readFile(new URL(`../../${packageJson.bin['msr-mongodb']}`, import.meta.url), 'utf8');
});

test('CLI reports the package manifest version', () => {
  const cli = new URL(`../../${packageJson.bin['msr-mongodb']}`, import.meta.url);
  const result = spawnSync(process.execPath, [cli.pathname, '--version'], { encoding: 'utf8' });

  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), packageJson.version);
});

test('CLI help omits unsupported backup and locking commands and options', () => {
  const cli = new URL(`../../${packageJson.bin['msr-mongodb']}`, import.meta.url);
  const result = spawnSync(process.execPath, [cli.pathname, '--help'], { encoding: 'utf8' });

  assert.equal(result.status, 0, result.stderr);
  for (const unsupportedSurface of ['backup', 'lock:status', 'lock:release', '--backup-mode', '--no-lock']) {
    assert.equal(result.stdout.includes(unsupportedSurface), false, `Help should not advertise ${unsupportedSurface}.`);
  }
});
