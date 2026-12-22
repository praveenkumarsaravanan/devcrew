import { groupRule } from '../src/criteria/groupRule.js';

for (const title of process.argv.slice(2)) {
  console.log(JSON.stringify(title), '->', JSON.stringify(groupRule(title)));
}
