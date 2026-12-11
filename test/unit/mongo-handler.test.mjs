import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import test from 'node:test';
import { MongoHandler } from '../../dist/service/MongoHandler.js';

const packageJson = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));

test('MongoHandler returns the standard adapter runner name', () => {
  const handler = Object.create(MongoHandler.prototype);

  assert.equal(handler.getName(), 'MSR MongoDB Runner');
});

test('MongoHandler reports the package manifest version', () => {
  const handler = Object.create(MongoHandler.prototype);

  assert.equal(handler.getVersion(), packageJson.version);
});
