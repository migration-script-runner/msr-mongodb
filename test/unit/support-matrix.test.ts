import { assert } from 'chai';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it as test } from 'mocha';

const supportMatrix = readFileSync(resolve(__dirname, '../../docs/v1.0.0-support-matrix.md'), 'utf8');

test('support plan distinguishes MongoDB Server targets from driver/runtime versions', () => {
  assert.match(supportMatrix, /MongoDB Server targets.*Server `8\.0` and `9\.0`/s);
  assert.match(supportMatrix, /MongoDB Node\.js driver.*package baseline `7\.10` and CI smoke endpoints `7\.9\.1`\/`7\.10`/s);
  assert.match(supportMatrix, /Node\.js runtime targets are `22` and `24`/);
});

test('server smoke checks are distinguished from adapter behavior coverage', () => {
  assert.match(supportMatrix, /The GitHub Actions compatibility smoke matrix uses driver `7\.9\.1` and `7\.10\.0` against both Server `8\.0` and `9\.0`, across Node\.js `22` and `24`/);
  assert.match(supportMatrix, /pinned MongoDB Server images are `8\.0\.40` and `9\.0\.9`/);
  assert.match(supportMatrix, /do not test adapter migration behavior/);
  assert.match(supportMatrix, /Driver `7\.6` is not used in CI because the official driver release notes report security fixes/);
  assert.match(supportMatrix, /integration suite runs public API and CLI migrations against disposable standalone services/);
  assert.match(supportMatrix, /transaction scenarios against single-node replica-set services at both server versions/);
  assert.match(supportMatrix, /does not establish multi-member failover or sharded-cluster support/);
});
