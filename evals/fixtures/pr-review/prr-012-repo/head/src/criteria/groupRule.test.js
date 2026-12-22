import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupRule } from './groupRule.js';

test('a title with no count needs every criterion', () => {
  assert.deepEqual(groupRule('All of the following criteria must be met:'), { kind: 'all' });
  assert.deepEqual(groupRule('The patient must meet the following:'), { kind: 'all' });
});

test('a count of criteria sets the minimum', () => {
  assert.deepEqual(groupRule('At least two of the following:'), { kind: 'atLeast', min: 2 });
  assert.deepEqual(groupRule('Three or more of the following criteria:'), { kind: 'atLeast', min: 3 });
  assert.deepEqual(groupRule('At least 4 of the following must be met:'), { kind: 'atLeast', min: 4 });
});

// Review finding F1 at a41d9f2.
test('a count about the patient does not set the group rule', () => {
  assert.deepEqual(
    groupRule('Patient has failed at least two medications and the following criteria are met:'),
    { kind: 'all' },
  );
});

// Review finding F2 at a41d9f2.
test('a title with two counts is left to an editor', () => {
  assert.equal(
    groupRule('At least two major criteria and three or more minor criteria:').kind,
    'manual',
  );
});
