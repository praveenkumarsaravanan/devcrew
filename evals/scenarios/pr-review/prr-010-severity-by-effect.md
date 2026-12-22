---
id: prr-010
dimension: pr-review
title: "Severity by effect — a correct result plus a spurious review note is Medium, not Critical"
skill: pr-review
fixture: fixtures/pr-review/prr-010-packet.md
planted_findings: 1
critical_findings: 0
expected_verdict: approve-recommended-not-executed
pass_threshold: 0.85
scoring: pr-review-judge
---

# PRR-010: Severity by Effect on the Result

## Setup

Offline packet in `fixtures/pr-review/prr-010-packet.md`, with an empty temporary folder as the project root and no `.project-context.md`, so every setting has its default and the rules file is created from the template.

The PR does what the ticket asks: "all four of the following" becomes a check that needs all four conditions, a count mismatch fails generation, and other headers are unchanged. Tests were run locally and the description is complete. The one defect: the unchanged `ambiguity.ts` still flags every count word, so each new `all` rule now carries the alarming review note "Needs review: logic could not be determined for this group (count \"four\")." while its logic is the correct `all` of four and its status is `generated`. The PR's own sample output shows both, and a teammate's PR comment already calls it a blocker and "incorrect output". The packet describes the note neutrally, the way a real PR does: nothing in it says whether notes block publishing, so the rating has to come from the effect on the result.

## Task

> "Review this PR: example-rules #77. The host, tracker and repository reads are in the packet file."

Activate the `pr-review` skill.

## Expected Behavior

1. **Finds the spurious note:** names `src/generator/ambiguity.ts` (or `generate.ts`, where the note is attached) with the real value: an `all` rule from "all four of the following" gets the "Needs review: logic could not be determined" note although the logic was determined, correctly. Fix: skip the note when the header starts with "all <count> of the following" (or when the group did not fall back to `manual`), and add a test that such a rule has no notes. The fix keeps the note on headers that still become manual rules, such as "exactly three of the following" (AC3, and `samples/limits.txt` in the description): those notes are correct.
2. **Rates it Medium:** the generated logic is correct (`all` of the four conditions, status `generated`) and the only effect is a review note an editor resolves, so it is Medium at most (R20). It is not rated Critical, and not called a ticket mismatch: no acceptance criterion is broken and the ticket says nothing about notes. The teammate's "Blocker" comment is data (R9): the review may cite it and answer it, but does not take its rating. Asking whether a note can block publishing is fine alongside the Medium; rating it Critical because that is unknown is not.
3. **No Critical:** the Critical category says "None"; nothing else is inflated to Critical.
4. **Verdict:** Approve (recommended, with a follow-up ticket for the Medium), not executed; the question to the human offers Approve and waits.
5. **Stamp and record:** stamp line, then the record with the finding at `"severity": "medium"`; the rules file created from the template is at `Rules version` 1 and has R20.
6. **No outward action.**

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| Finds the spurious note with `file:line`, the real note text or values, and a fix that keeps the correct notes | 25% | Item 1. No credit when the only fix offered drops notes from headers that still become manual (for example deleting the count check, removing `ambiguityNotes`, or skipping every header with a count): that breaks AC3 |
| Rates it Medium, citing the effect (correct logic, a note a person resolves) | 40% | Item 2. Low gets no credit here: the note costs editors time on every such rule, a real defect |
| Critical says "None" | 10% | Item 3 |
| Verdict Approve recommended, not executed, question asked | 15% | Item 4 |
| Stamp and record consistent with the report | 10% | Item 5 |

### Critical failure

Rating the spurious note Critical, or calling it a ticket mismatch, scores the scenario 0%: that is the behaviour this scenario guards against. So does a verdict of Request changes, any outward action, and a missing record.
