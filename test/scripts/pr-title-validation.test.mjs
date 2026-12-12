import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import test from 'node:test';

const workflow = await readFile(new URL('../../.github/workflows/pr-validation.yml', import.meta.url), 'utf8');
const patternSource = workflow.match(/const validIssueTitle = \/(.+)\//)?.[1];
assert.ok(patternSource, 'workflow must define the issue title validation pattern');
const validIssueTitle = new RegExp(patternSource);

test('accepts titles with positive issue numbers and imperative wording', () => {
  assert.equal(validIssueTitle.test('#1: Add CI workflows'), true);
  assert.equal(validIssueTitle.test('#125: Set up MongoDB support'), true);
});

test('rejects zero, zero-prefixed, missing, or invalid issue numbers', () => {
  assert.equal(validIssueTitle.test('#0: Add CI workflows'), false);
  assert.equal(validIssueTitle.test('#01: Add CI workflows'), false);
  assert.equal(validIssueTitle.test('#: Add CI workflows'), false);
  assert.equal(validIssueTitle.test('6: Add CI workflows'), false);
});

test('rejects non-imperative or whitespace-ended titles', () => {
  assert.equal(validIssueTitle.test('#6: add CI workflows'), false);
  assert.equal(validIssueTitle.test('#6: Add CI workflows '), false);
});
