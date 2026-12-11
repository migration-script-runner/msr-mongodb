import assert from 'node:assert/strict';
import test from 'node:test';
import { supportsTrustedPublishing } from '../../.github/scripts/npm-oidc-version.mjs';

test('accepts npm 11.5.1 and newer stable versions', () => {
  assert.equal(supportsTrustedPublishing('11.5.1'), true);
  assert.equal(supportsTrustedPublishing('11.6.0'), true);
  assert.equal(supportsTrustedPublishing('12.0.0'), true);
});

test('rejects npm versions below the Trusted Publishing minimum', () => {
  assert.equal(supportsTrustedPublishing('11.5.0'), false);
  assert.equal(supportsTrustedPublishing('11.4.99'), false);
  assert.equal(supportsTrustedPublishing('10.9.9'), false);
});

test('rejects missing, malformed, and prerelease versions', () => {
  assert.equal(supportsTrustedPublishing(undefined), false);
  assert.equal(supportsTrustedPublishing('not-a-version'), false);
  assert.equal(supportsTrustedPublishing('11.5.1-beta.0'), false);
});
