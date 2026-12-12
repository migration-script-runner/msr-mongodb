import { assert } from 'chai';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { it as test } from 'mocha';
import { resolve } from 'node:path';

interface PackageMetadata {
  version: string;
  exports: { '.': { require: string; types: string } };
  bin: { 'msr-mongodb': string };
}

const packageJson = JSON.parse(readFileSync(resolve(__dirname, '../../package.json'), 'utf8')) as PackageMetadata;

test('built package resolves through its public self-reference', async () => {
  const entrypoint = await import('@migration-script-runner/mongodb');
  assert.equal(typeof entrypoint, 'object');
  assert.equal(typeof entrypoint.MongoRunner.getInstance, 'function');
  assert.equal(typeof entrypoint.MongoConfigLoader, 'function');
  readFileSync(resolve(__dirname, '../../', packageJson.exports['.'].require), 'utf8');
  readFileSync(resolve(__dirname, '../../', packageJson.exports['.'].types), 'utf8');
  readFileSync(resolve(__dirname, '../../', packageJson.bin['msr-mongodb']), 'utf8');
});

test('CLI reports the package manifest version', () => {
  const cli = resolve(__dirname, '../../', packageJson.bin['msr-mongodb']);
  const result = spawnSync(process.execPath, [cli, '--version'], { encoding: 'utf8' });

  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), packageJson.version);
});

test('CLI help omits unsupported backup and locking commands and options', () => {
  const cli = resolve(__dirname, '../../', packageJson.bin['msr-mongodb']);
  const result = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });

  assert.equal(result.status, 0, result.stderr);
  for (const unsupportedSurface of ['backup', 'lock:status', 'lock:release', '--backup-mode', '--no-lock']) {
    assert.equal(result.stdout.includes(unsupportedSurface), false, `Help should not advertise ${unsupportedSurface}.`);
  }
});
