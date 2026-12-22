# example-criteria

Turns written coverage criteria into checks. A criteria block is a title line
followed by a list; `groupRule(title)` reads the title and says how many of the
listed criteria must be met.

- `npm test` runs the unit tests (Node 20 or later, no dependencies).
- `npm run fixtures` runs every title in `fixtures/titles.json` through
  `groupRule` and compares the result with the expected rule.
- `node scripts/try.js "<title>" ...` prints the rule for each title given.
