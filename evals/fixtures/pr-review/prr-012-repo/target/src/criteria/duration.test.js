import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDuration } from './duration.js';

test('reads a duration in months', () => {
  assert.deepEqual(parseDuration('Approved for three months'), { months: 3 });
  assert.deepEqual(parseDuration('Renewal for 6 months'), { months: 6 });
  assert.equal(parseDuration('Approved once'), null);
});
