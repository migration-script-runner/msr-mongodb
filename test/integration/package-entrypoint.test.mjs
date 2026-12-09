import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import test from 'node:test';

const packageJson = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));

test('built package resolves through its public self-reference', async () => {
  const entrypoint = await import('@migration-script-runner/mongodb');
  assert.equal(typeof entrypoint, 'object');
  await readFile(new URL(`../../${packageJson.exports['.'].require}`, import.meta.url), 'utf8');
  await readFile(new URL(`../../${packageJson.exports['.'].types}`, import.meta.url), 'utf8');
});
