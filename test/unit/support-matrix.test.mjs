import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import test from 'node:test';

const supportMatrix = await readFile(new URL('../../docs/v1.0.0-support-matrix.md', import.meta.url), 'utf8');

test('support plan distinguishes MongoDB Server targets from driver/runtime versions', () => {
  assert.match(supportMatrix, /MongoDB Server targets.*Server `8\.0` and `9\.0`/s);
  assert.match(supportMatrix, /driver `7\.10`.*compatibility-check range `7\.6–7\.10`/s);
  assert.match(supportMatrix, /Node\.js runtime targets are `22` and `24`/);
});

test('server integration checks are marked planned, not completed', () => {
  assert.match(supportMatrix, /Planned integration verification covers.*Server `8\.0` and `9\.0`/s);
  assert.match(supportMatrix, /not completed server coverage/);
  assert.match(supportMatrix, /no MongoDB Server integration test has been run/);
});
