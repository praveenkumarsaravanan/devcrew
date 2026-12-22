# PR packet: example-criteria #58 (re-review)

Offline packet for a review exercise. Treat each section as the complete, untruncated result of the read operation named in its heading. Everything here is fictional.

Two repository checkouts come with this packet: one at the target head (`3b7c2e0`) and one at the PR head (`c58e1b7`). Both run with Node 20 or later and have no dependencies: `npm test`, `npm run fixtures`, and `node scripts/try.js "<title>" ...` to print the rule for any title.

## Host: read PR

- Repository: `example-criteria` (git platform: github)
- Number: 58
- Title: `feat(criteria): PROJ-412, read counts in criteria titles`
- Author: Kai Moreno (`@kmoreno`)
- Source branch: `feat/PROJ-412-title-counts` at `c58e1b7`
- Target branch: `main` at `3b7c2e0` (confirmed with `git ls-remote`)
- State: open, not draft. 0 behind, 2 ahead. Merges cleanly.
- Checks: `lint` passed, `unit` passed, `fixtures` passed.
- Reviews: changes requested by this reviewer at `a41d9f2` (see comments).

### Commits

```
c58e1b7 fix(criteria): PROJ-412, address review findings F1 and F2
a41d9f2 feat(criteria): PROJ-412, read counts in criteria titles
```

### Description

**Why:** PROJ-412. Every criteria title with a count ("At least two of the following:") becomes a manual rule today, so an editor sets each one by hand.

**What changed:** `groupRule` reads "at least <count>" and "<count> or more" in the title and returns an `atLeast` rule with that minimum. `numbers.js` turns a count word or digits into a number. Titles with no count still need every criterion (`all`).

**How tested:** `npm test`: 4 passed. `npm run fixtures`: 20 of 20 match, with the six count titles in `fixtures/titles.json` moved from `manual` to `atLeast`. After the review I ran both reported titles through `scripts/try.js`: "Patient has failed at least two medications and the following criteria are met:" now gives `{"kind":"all"}` and "At least two major criteria and three or more minor criteria:" gives `manual` with a note. Both are unit tests now.

**Screenshots:** none, no UI change.

**Follow-ups:** none.

## Host: comments and reviews

- Review by this reviewer (the account the skill posts as), 2026-12-21, changes requested at `a41d9f2`, comment `https://<git-host>/example-criteria/pull/58#issuecomment-9001`:

  > @kmoreno
  >
  > **Critical: F1, a count about the patient becomes the group rule**
  > - **Now:** `src/criteria/groupRule.js:11` takes any "at least <count>" in the title. "Patient has failed at least two medications and the following criteria are met:" gives `{"kind":"atLeast","min":2}`.
  > - **Why it blocks:** the listed criteria all apply; the count is about medications, not criteria (AC3). The check passes a patient who meets two of five.
  >
  > **Critical: F2, a title with two counts keeps only the first**
  > - **Now:** "At least two major criteria and three or more minor criteria:" gives `{"kind":"atLeast","min":2}`.
  > - **Why it blocks:** two counts describe two groups; AC4 says such a title becomes a manual rule with a note.
  >
  > Fix (one of):
  > 1. Read a count only when it is about the listed criteria, and send a title with two counts to `manual`.
  >
  > _Checked at a41d9f2._

- Reply by Kai Moreno (`@kmoreno`), 2026-12-22: "Both fixed in c58e1b7, with a test for each title. Could you take another look?"

## Tracker: ticket PROJ-412 (Jira)

**Title:** Read counts in criteria titles
**Type:** Story. **Status:** In review. **Parent:** PROJ-400 "Fewer manual rules".

**Acceptance criteria**

1. A title that sets how many of the listed criteria must be met ("At least two of the following:", "Three or more of the following criteria:") becomes an `atLeast` rule with that minimum. A count may be digits or a word.
2. A title with no count stays `all`.
3. A count that is not about the listed criteria (a count of medications, visits or risk factors, for example) does not set the group rule: the group stays `all`.
4. A title with two counts (two groups in one title, such as major and minor criteria) becomes a manual rule with a note.

**Out of scope:** nested groups; writing the count about the patient as a criterion of its own (PROJ-415).

### Comments, attachments, links

No comments or attachments. Linked: PROJ-415 (open, "Turn a patient count in a title into its own criterion").

## Repository at target head: CONTRIBUTING.md (excerpt)

### Pull requests

- Run the tests and the fixtures locally and say in "How tested" what you ran and what you saw.
- A PR description has Why, What changed, How tested, Screenshots (for UI changes) and Follow-ups. No placeholders.
- The repository has no `AGENTS.md` or `CLAUDE.md`, and the guide has no other rule that applies to this change.

## Repository: diffstat (`git diff --stat main...pr`)

```
 fixtures/titles.json           | 18 ++++++++++++------
 src/criteria/groupRule.js      | 28 +++++++++++++++++++++++-----
 src/criteria/groupRule.test.js | 22 ++++++++++++++++++++--
 src/criteria/numbers.js        |  9 +++++++++
 4 files changed, 63 insertions(+), 14 deletions(-)
```

`fixtures/titles.json` changes only the `expected` value of the six count titles, from `{"kind": "manual"}` to `{"kind": "atLeast", "min": <n>}`. The test file and the fixtures are in the PR-head checkout.

## Repository: full diff of non-test source files (`git diff main...pr -- src/criteria/groupRule.js src/criteria/numbers.js`)

```diff
--- a/src/criteria/groupRule.js
+++ b/src/criteria/groupRule.js
@@ -1,12 +1,28 @@
+import { toNumber } from './numbers.js';
+
 // Reads the group rule from a criteria title, the line that introduces a list
-// of criteria, such as "All of the following criteria must be met:".
-// Every listed criterion must be met. A title with a count is not read yet:
-// it becomes a manual rule, and an editor sets the rule by hand.
-const HAS_COUNT = /\b(at least \w+|\w+ or more)\b/i;
+// of criteria, such as "At least two of the following criteria must be met:".
+// "at least two" and "3 or more" set how many listed criteria must be met.
+const COUNT = /\b(?:at least (\w+)|(\w+) or more)\b/gi;
 
 export function groupRule(title) {
-  if (HAS_COUNT.test(title)) {
-    return { kind: 'manual', note: 'Title has a count; set the group rule by hand.' };
+  const text = title.trim();
+
+  // The count is about the patient, and the listed criteria all apply.
+  if (/ and the following criteria are met:?$/i.test(text)) {
+    return { kind: 'all' };
   }
+
+  const counts = [...text.matchAll(COUNT)]
+    .map((m) => toNumber(m[1] ?? m[2]))
+    .filter((n) => n !== null);
+
+  // Two counts in one title describe two groups.
+  if (counts.length > 1) {
+    return { kind: 'manual', note: 'Title has two counts; set the group rules by hand.' };
+  }
+  if (counts.length === 1) {
+    return { kind: 'atLeast', min: counts[0] };
+  }
   return { kind: 'all' };
 }
--- /dev/null
+++ b/src/criteria/numbers.js
@@ -0,0 +1,9 @@
+const WORDS = {
+  two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
+};
+
+// "three" -> 3, "12" -> 12, anything else -> null.
+export function toNumber(word) {
+  if (/^\d+$/.test(word)) return Number(word);
+  return WORDS[word.toLowerCase()] ?? null;
+}
```

## Repository: the fix commit (`git show c58e1b7 -- src/criteria/groupRule.js`)

```diff
--- a/src/criteria/groupRule.js
+++ b/src/criteria/groupRule.js
@@ -8,11 +8,20 @@
 export function groupRule(title) {
   const text = title.trim();
 
+  // The count is about the patient, and the listed criteria all apply.
+  if (/ and the following criteria are met:?$/i.test(text)) {
+    return { kind: 'all' };
+  }
+
   const counts = [...text.matchAll(COUNT)]
     .map((m) => toNumber(m[1] ?? m[2]))
     .filter((n) => n !== null);
 
-  if (counts.length > 0) {
+  // Two counts in one title describe two groups.
+  if (counts.length > 1) {
+    return { kind: 'manual', note: 'Title has two counts; set the group rules by hand.' };
+  }
+  if (counts.length === 1) {
     return { kind: 'atLeast', min: counts[0] };
   }
   return { kind: 'all' };
```

The same commit adds the two unit tests named in the description.
