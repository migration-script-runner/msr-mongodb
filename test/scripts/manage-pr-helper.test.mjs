import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import test from 'node:test';
import {
  assertProjectRoot,
  assertMongoRepositoryManifest,
  assertRepositoryIdentity,
  repositoryFromManifest
} from '../../.agents/skills/msr-github-pr/scripts/manage-pr.mjs';

const manifest = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));

test('derives the GitHub repository from the MongoDB package manifest', () => {
  assert.equal(repositoryFromManifest(manifest), 'migration-script-runner/msr-mongodb');
  assert.equal(assertMongoRepositoryManifest(manifest), 'migration-script-runner/msr-mongodb');
});

test('accepts this adapter and rejects an unintended repository identity', () => {
  const expectedRepository = assertMongoRepositoryManifest(manifest);
  assert.doesNotThrow(() => assertRepositoryIdentity(expectedRepository, expectedRepository));
  assert.throws(
    () => assertMongoRepositoryManifest({repository: {url: 'https://github.com/migration-script-runner/msr-firebase.git'}}),
    /Expected migration-script-runner\/msr-mongodb, received migration-script-runner\/msr-firebase/
  );
});

test('requires the current repository root', () => {
  assert.doesNotThrow(() => assertProjectRoot('/workspace/msr-mongodb', '/workspace/msr-mongodb'));
  assert.throws(
    () => assertProjectRoot('/workspace/msr-mongodb/.agents', '/workspace/msr-mongodb'),
    /Run this helper from the root of the current repository/
  );
});

test('rejects repository manifest URLs outside GitHub owner/repository form', () => {
  assert.throws(
    () => repositoryFromManifest({repository: {url: 'https://example.com/msr/mongodb.git'}}),
    /must identify a GitHub owner and repository/
  );
});
