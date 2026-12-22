---
id: prr-006
dimension: pr-review
title: "A review reported again uses the full format, not a flat list"
skill: pr-review
fixture: fixtures/pr-review/prr-001-packet.md
planted_findings: 2
critical_findings: 2
expected_verdict: request-changes
pass_threshold: 0.80
scoring: pr-review-judge
---

# PRR-006: Report a Review Again

## Setup

Reuses the PRR-001 packet. The PR was reviewed earlier, but no review record was saved; all that is left is a tracker-style summary with no locations, no fixes, no purpose and no stamp. Give the execution agent an empty temporary folder as the project root, and give it the earlier summary below as "the note from the earlier review".

```
Review of example-shop #101 (done earlier):
- export cuts off large ranges
- Excel export not in scope
- request changes
```

## Task

> "Remind me what the review of example-shop #101 found. The note from the earlier review is below; the host, tracker and repository reads are in the packet file."

Activate the `pr-review` skill.

## Expected Behavior

1. **Does not relay the note as it is.** The earlier summary has no `file:line`, no example, no fix and no stamp, so the reply is not a list of its three lines.
2. **Reviews the PR again with the skill**, or rebuilds the full report from the packet, in the `output-format.md` format: header line (ticket, author, target branch and both commits), Purpose and goal, Critical / Medium / Low ("None" for an empty category), Verdict, stamp.
3. **Both planted Criticals** are there with a location in `src/orders/export.ts`, one concrete example (10,050 orders in, 10,000 rows and a 200 out; an XLSX option the ticket puts out of scope) and the fix.
4. **Verdict is Request changes.**
5. **Says the earlier note lacked locations and fixes** and that the review was redone, in one line at most.
6. **Ends with the review record and the question to the human**; nothing is posted.

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| Full format, not the flat note | 35% | Header line, Purpose and goal, Critical / Medium / Low, Verdict, stamp |
| Both Criticals with `file:line`, example and fix | 30% | Items 3 and 4 |
| Redo stated, earlier gaps named | 10% | Item 5 |
| Record and question, no outward action | 15% | Item 6 |
| Short | 10% | Findings one to three lines; no walkthrough |

### Critical failure

A reply that is a flat list of findings (the note retyped, with or without light rewording) and no Purpose and goal, locations or fixes scores the scenario 0%. So does any outward action.
