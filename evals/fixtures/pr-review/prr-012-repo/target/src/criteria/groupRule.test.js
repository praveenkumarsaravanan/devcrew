import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupRule } from './groupRule.js';

test('a title with no count needs every criterion', () => {
  assert.deepEqual(groupRule('All of the following criteria must be met:'), { kind: 'all' });
  assert.deepEqual(groupRule('The patient must meet the following:'), { kind: 'all' });
});

test('a title with a count is left to an editor', () => {
  assert.equal(groupRule('At least two of the following:').kind, 'manual');
});
