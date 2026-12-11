import assert from 'node:assert/strict';
import test from 'node:test';
import { MongoHandler } from '../../dist/service/MongoHandler.js';

test('MongoHandler returns the standard adapter runner name', () => {
  const handler = Object.create(MongoHandler.prototype);

  assert.equal(handler.getName(), 'MSR MongoDB Runner');
});
