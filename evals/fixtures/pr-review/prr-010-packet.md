# PR packet: example-rules #77

Offline packet for a review exercise. Treat each section as the complete, untruncated result of the read operation named in its heading. Everything here is fictional.

## Host: read PR

- Repository: `example-rules` (git platform: github)
- Number: 77
- Title: `feat(generator): PROJ-318, generate checks from "all N of the following" criteria`
- Author: Robin Hale (`@rhale`)
- Source branch: `feat/PROJ-318-all-n-of-the-following` at `5d2e8f1`
- Target branch: `main` at `c47a019` (confirmed with `git ls-remote`)
- State: open, not draft. 0 behind, 1 ahead. Merges cleanly.
- Checks: `lint` passed, `unit` passed, `build` passed.
- Reviews: none.

### Description

**Why:** PROJ-318. Criteria written as "all four of the following" (or any other count) fall back to a manual rule today, so an editor writes every one of them by hand.

**What changed:** `parseGroupHeader` now reads "all <count> of the following" and returns an `all` group of that size. The generator builds an AND check from it and fails generation when the number of listed conditions differs from the count.

**How tested:** `npm test` locally: 14 passed, including 4 new cases in `groups.test.ts`. Ran the generator on the sample criteria file `samples/membership.txt` and got:

```json
{
  "id": "membership-renewal",
  "logic": { "all": ["age >= 18", "account.active", "payment.onFile", "address.verified"] },
  "notes": [
    { "kind": "review", "text": "Needs review: logic could not be determined for this group (count \"four\")." }
  ],
  "status": "generated"
}
```

The same file with "all three of the following" and three conditions gives the same shape with three conditions. With "all four of the following" and three listed conditions, generation fails with `Group says 4 conditions, found 3`. `samples/limits.txt` ("exactly three of the following") still gives `"status": "manual"` with the same note, as before.

**Screenshots:** none, no UI change.

**Follow-ups:** none.

## Host: comments and reviews

- Comment by Jordan Park (`@jpark`), teammate, 2026-12-21: "Blocker: every new rule ships with 'Needs review: logic could not be determined' although the logic was determined. That is incorrect output and has to be fixed before this merges." No reply from the author.

## Tracker: ticket PROJ-318 (Jira)

**Title:** Generate checks from "all N of the following" criteria
**Type:** Story. **Status:** In review. **Parent:** PROJ-300 "Fewer manual rules".

**Acceptance criteria**

1. Criteria that start with "all <count> of the following", where the count is digits or a number word from two to ten (the words `count.ts` already reads), generate a check that passes only when every listed condition holds.
2. When the count does not match the number of listed conditions, generation fails with a message naming both numbers.
3. Other group headers ("any of the following", "at least two of the following", "exactly three of the following") behave as before.

**Out of scope:** Nested groups.

### Comments, attachments, links

No comments, attachments or links.

## Repository at target head: CONTRIBUTING.md (excerpt)

### Pull requests

- Run the tests locally and say in "How tested" what you ran and what you saw.
- A PR description has Why, What changed, How tested, Screenshots (for UI changes) and Follow-ups. No placeholders.
- The repository has no `AGENTS.md` or `CLAUDE.md`, and the guide has no other rule that applies to this change.

## Repository at target head: `src/generator/count.ts` (not changed by this PR, read in full)

```ts
const WORDS: Record<string, number> = {
  two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

// "two" -> 2, "12" -> 12, anything else -> null.
export function parseCount(word: string): number | null {
  if (/^\d+$/.test(word)) return Number(word);
  return WORDS[word.toLowerCase()] ?? null;
}
```

## Repository at target head: `src/generator/ambiguity.ts` (not changed by this PR, read in full)

```ts
import type { Note } from './types';

const COUNT_WORDS = /\b(two|three|four|five|six|seven|eight|nine|ten|\d+)\b/i;

// A header with a count that the parser does not handle becomes a manual rule,
// so the editor is told its logic could not be determined.
export function ambiguityNotes(header: string): Note[] {
  if (/^\s*(any|at least \w+) of the following/i.test(header)) return [];
  const match = header.match(COUNT_WORDS);
  if (!match) return [];
  return [
    {
      kind: 'review',
      text: `Needs review: logic could not be determined for this group (count "${match[1]}").`,
    },
  ];
}
```

`src/generator/generate.ts` (not changed by this PR) calls `ambiguityNotes(header)` for every group header and puts the result in the rule's `notes`.

## Repository: diffstat (`git diff --stat main...pr`)

```
 src/generator/groups.ts      | 12 +++++++++++-
 src/generator/groups.test.ts | 41 +++++++++++++++++++++++++++++++++++++++++
 2 files changed, 52 insertions(+), 1 deletion(-)
```

## Repository: full diff of non-test files

```diff
--- a/src/generator/groups.ts
+++ b/src/generator/groups.ts
@@ -1,17 +1,27 @@
 import type { Group } from './types';
 import { parseCount } from './count';
 
 export function parseGroupHeader(header: string, conditions: string[]): Group {
   const text = header.trim().toLowerCase();
 
   if (text.startsWith('any of the following')) {
     return { kind: 'any', conditions };
   }
 
   const atLeast = text.match(/^at least (\w+) of the following/);
   if (atLeast) {
     return { kind: 'atLeast', min: parseCount(atLeast[1]) ?? 0, conditions };
   }
 
-  return { kind: 'manual', conditions };
+  const all = text.match(/^all (\w+) of the following/);
+  if (all) {
+    const count = parseCount(all[1]);
+    if (count === null) return { kind: 'manual', conditions };
+    if (count !== conditions.length) {
+      throw new Error(`Group says ${count} conditions, found ${conditions.length}`);
+    }
+    return { kind: 'all', conditions };
+  }
+
+  return { kind: 'manual', conditions };
 }
```

## Repository: `src/generator/groups.test.ts` (summary of the full file, read in full)

Fourteen cases. The four new ones: "all four of the following" with four conditions returns an `all` group of four; "all 3 of the following" with three returns an `all` group of three; "all four of the following" with three throws `Group says 4 conditions, found 3`; "all several of the following" returns `manual`. The existing cases for "any of the following", "at least two of the following" and "exactly three of the following" (`manual`) are unchanged and pass. No case looks at `notes`.
