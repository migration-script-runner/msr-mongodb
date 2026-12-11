import { assert } from 'chai';
import process from 'node:process';
import { it as test } from 'mocha';
import { reportCliError } from '../../dist/cli.js';

test('CLI error reporter formats Error instances and sets a failing process status', () => {
  const originalError = globalThis.console.error;
  const originalExitCode = process.exitCode;
  const messages: string[] = [];
  globalThis.console.error = (message: string) => { messages.push(message); };

  try {
    process.exitCode = 0;
    reportCliError(new Error('runner failed'));

    assert.deepEqual(messages, ['MongoDB CLI error: runner failed']);
    assert.equal(process.exitCode, 1);
  } finally {
    globalThis.console.error = originalError;
    process.exitCode = originalExitCode;
  }
});

test('CLI error reporter formats non-Error values', () => {
  const originalError = globalThis.console.error;
  const originalExitCode = process.exitCode;
  const messages: string[] = [];
  globalThis.console.error = (message: string) => { messages.push(message); };

  try {
    process.exitCode = 0;
    reportCliError('unexpected rejection');

    assert.deepEqual(messages, ['MongoDB CLI error: unexpected rejection']);
    assert.equal(process.exitCode, 1);
  } finally {
    globalThis.console.error = originalError;
    process.exitCode = originalExitCode;
  }
});
