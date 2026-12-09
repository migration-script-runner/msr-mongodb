import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import test from 'node:test';

const packageJson = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));

test('package metadata identifies the MongoDB adapter and supported Node majors', () => {
  assert.equal(packageJson.name, '@migration-script-runner/mongodb');
  assert.equal(packageJson.version, '1.0.0');
  assert.equal(packageJson.repository.url, 'https://github.com/migration-script-runner/msr-mongodb.git');
  assert.equal(packageJson.license, 'SEE LICENSE IN LICENSE');
  assert.equal(packageJson.engines.node, '^22.13.0 || ^24.0.0');
  assert.equal(packageJson.dependencies['@migration-script-runner/core'], '^1.0.0');
  assert.equal(packageJson.dependencies.mongodb, '^7.10.0');
});
