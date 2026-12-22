import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { groupRule } from '../src/criteria/groupRule.js';

const cases = JSON.parse(readFileSync(new URL('../fixtures/titles.json', import.meta.url)));
let failed = 0;
for (const { title, expected } of cases) {
  const actual = groupRule(title);
  const same = isDeepStrictEqual(
    { kind: actual.kind, min: actual.min },
    { kind: expected.kind, min: expected.min },
  );
  if (!same) {
    failed += 1;
    console.log(`MISMATCH ${JSON.stringify(title)}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}
console.log(`${cases.length - failed} of ${cases.length} match`);
process.exitCode = failed ? 1 : 0;
