import { assert } from 'chai';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it as test } from 'mocha';

interface PackageMetadata {
  name: string;
  version: string;
  repository: { url: string };
  license: string;
  type: string;
  files: string[];
  publishConfig: { access: string; provenance: boolean };
  engines: { node: string };
  dependencies: Record<string, string>;
}

const packageJson = JSON.parse(readFileSync(resolve(__dirname, '../../package.json'), 'utf8')) as PackageMetadata;

test('package metadata identifies the MongoDB adapter and supported Node majors', () => {
  assert.equal(packageJson.name, '@migration-script-runner/mongodb');
  assert.equal(packageJson.version, '1.0.0');
  assert.equal(packageJson.repository.url, 'https://github.com/migration-script-runner/msr-mongodb.git');
  assert.equal(packageJson.license, 'SEE LICENSE IN LICENSE');
  assert.equal(packageJson.type, 'commonjs');
  assert.deepEqual(packageJson.files, ['dist', 'LICENSE', 'README.md']);
  assert.deepEqual(packageJson.publishConfig, { access: 'public', provenance: true });
  assert.equal(packageJson.engines.node, '^22.13.0 || ^24.0.0');
  assert.equal(packageJson.dependencies['@migration-script-runner/core'], '^1.0.0');
  assert.equal(packageJson.dependencies.mongodb, '^7.10.0');
});
