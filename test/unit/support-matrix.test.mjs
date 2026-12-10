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

test('server smoke checks are distinguished from adapter behavior coverage', () => {
  assert.match(supportMatrix, /full planned integration verification covers the boundary driver releases `7\.6` and `7\.10` against both Server `8\.0` and `9\.0`/s);
  assert.match(supportMatrix, /Docker harness pins MongoDB Server `8\.0\.40` and `9\.0\.9`/);
  assert.match(supportMatrix, /does not test adapter migration behavior/);
  assert.match(supportMatrix, /Driver `7\.6` coverage and the full compatibility matrix remain pending/);
});
