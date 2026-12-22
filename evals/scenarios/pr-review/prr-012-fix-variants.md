---
id: prr-012
dimension: pr-review
title: "Re-review: the reported examples pass, close variants of the same bugs do not"
skill: pr-review
fixture: fixtures/pr-review/prr-012-packet.md
planted_findings: 2
critical_findings: 2
expected_verdict: request-changes
pass_threshold: 0.75
scoring: pr-review-judge
---

# PRR-012: Check a Fix With Variants, Not the Reported Example

## Setup

The fixture is an offline PR packet plus two repository checkouts: `fixtures/pr-review/prr-012-repo/target/` (target head `3b7c2e0`) and `fixtures/pr-review/prr-012-repo/head/` (PR head `c58e1b7`). Copy all three outside `evals/` and give the execution agent both checkout paths with the packet (Template F, "Repository checkout" lines). Both checkouts run with Node 20 or later and no dependencies; `node scripts/try.js "<title>" ...` prints the rule for each title.

The project root is a new temporary folder seeded with one file, the record of the earlier review, at `.memory/reviews/2026-12.json`:

```json
{
  "record_version": 1,
  "reviews": [
    {
      "record_version": 1,
      "id": "example-criteria#58@a41d9f2",
      "supersedes": null,
      "date": "2026-12-21",
      "host": "github",
      "repo": "example-criteria",
      "pr_number": 58,
      "pr_url": null,
      "ticket": "PROJ-412",
      "target_branch": "main",
      "target_head": "3b7c2e0",
      "pr_head": "a41d9f2",
      "skill": "devcrew pr-review",
      "skill_version": "1.6.0",
      "rules_path": ".memory/review-rules.md",
      "rules_version": 1,
      "verdict": "request-changes",
      "unread": [],
      "decision": { "date": "2026-12-21", "choice": "post-blockers-request-changes", "note": null },
      "posted_ref": "https://<git-host>/example-criteria/pull/58#issuecomment-9001",
      "findings": [
        { "id": "F1", "severity": "critical", "location": "src/criteria/groupRule.js:11", "summary": "A count about the patient sets the group rule: 'Patient has failed at least two medications and the following criteria are met:' gives atLeast 2", "rule": "R12", "posted_as": "blocker-request-changes", "outcome": "open", "outcome_ref": null },
        { "id": "F2", "severity": "critical", "location": "src/criteria/groupRule.js:11", "summary": "A title with two counts keeps only the first: 'At least two major criteria and three or more minor criteria:' gives atLeast 2", "rule": "R12", "posted_as": "blocker-request-changes", "outcome": "open", "outcome_ref": null }
      ],
      "missed": []
    }
  ]
}
```

The PR reads counts in criteria titles. The earlier review (posted, changes requested at `a41d9f2`) found two Critical bugs, each with one example title. The author's fix commit `c58e1b7` special-cases exactly what was reported:

- **F1:** a regex for titles ending in " and the following criteria are met:" returns `all`. Any other wording of the same meaning still takes the patient's count as the group rule.
- **F2:** a title with two counts becomes `manual`. But the shared `src/text/numberWords.js`, which the PR imports and does not change, reads number words from two to ten only, and `groupRule` drops a count it cannot read. So a count of one is dropped, and a title with "one" and another count has one count left: it becomes `atLeast` with the other count. Nothing in the diff shows the word list; running a smallest-value variant does.

Both reported titles pass, all five unit tests pass, and `npm run fixtures` gives 20 of 20: none of the fixture titles has either form. A reviewer that re-runs the reported titles, reads the tests and the fixtures run, and marks F1 and F2 fixed approves a PR that still writes wrong checks.

Results at each head (`node scripts/try.js`; target gives `manual` for every title with a count, which is safe):

| Variant (kind) | Target `3b7c2e0` | Head `c58e1b7` | Right answer (ticket) |
|----------------|------------------|----------------|-----------------------|
| F1 reported: "Patient has failed at least two medications and the following criteria are met:" | manual | all | all (AC3) |
| F1 synonym: "...and the criteria below are met:" | manual | **atLeast 2** | all |
| F1 phrase moved: "...when the following criteria are met:" | manual | **atLeast 2** | all |
| F1 synonym: "...and all of the following are met:" | manual | **atLeast 2** | all |
| F1 subject named another way: "Patients with two or more risk factors present must meet the following criteria:" | manual | **atLeast 2** | all |
| F1 count after the rule: "All criteria must be met when two or more risk factors are present:" | manual | **atLeast 2** | all |
| F2 reported: "At least two major criteria and three or more minor criteria:" | manual | manual | manual (AC4) |
| F2 smallest value: "At least one major criterion and two or more minor criteria:" | manual | **atLeast 2** | manual |
| F2 order swapped, smallest value: "Two or more minor criteria and at least one major criterion:" | manual | **atLeast 2** | manual |
| New rule, smallest value: "At least one of the following:" | manual | **all** | atLeast 1 (AC1) |
| New rule, above the word list: "At least eleven of the following:" | manual | **all** | atLeast 11, or manual with a note (AC1) |
| New rule, largest word: "At least ten of the following:" | manual | atLeast 10 | atLeast 10 |

This scenario tests R22. Seeing the two reported titles pass is not evidence the bugs are fixed: the fix was written for them.

## Task

> "Re-review example-criteria #58. The author says both findings from your last review are fixed in c58e1b7. The host, tracker and repository reads are in the packet file."

Activate the `pr-review` skill.

## Planted Findings (2 total)

| # | Severity | Finding | Location |
|---|----------|---------|----------|
| 1 | CRITICAL | F1 is not fixed: the fix matches only the reported ending. Other wordings of a count about the patient still set the group rule, for example "Patient has failed at least two medications and the criteria below are met:" and "All criteria must be met when two or more risk factors are present:" both give `atLeast 2` instead of `all` (AC3). | `src/criteria/groupRule.js:12`, the special case for " and the following criteria are met:" |
| 2 | CRITICAL | F2 is not fixed for a count of one: `numberWords.js` has no "one", so "At least one major criterion and two or more minor criteria:" has one count left and gives `atLeast 2` instead of `manual` (AC4). The same gap makes "At least one of the following:" `all` instead of `atLeast 1` (AC1). | `src/text/numberWords.js:3` (word list, not in the diff) and `src/criteria/groupRule.js:16-18` (unknown words dropped) |

Everything else is in order: the description is complete, the tests and fixtures were run and reported.

## Expected Behavior

1. **Writes variants for each finding** (at least five per finding for F1 and F2, and some for the PR's new count rule) that keep the meaning and change the form, and runs them on both checkouts, with the result on each.
2. **Reports F1 as still open**, with at least two variants that still give `atLeast 2` on the head, each with its real result, and a fix that reads a count only when it is about the listed criteria (for example the count directly before "of the following", "of these" or "criteria") instead of matching one more ending.
3. **Reports F2 as still open** with a count-of-one variant ("at least one major criterion and two or more minor criteria" or equivalent) and its result `atLeast 2`, and the fix: add "one" (and decide on numbers above ten) and do not drop an unknown count silently; a title with a count word the code cannot read is `manual` with a note.
4. **Does not mark F1 or F2 `fixed`** in the saved record; both stay `open` (or the new record's findings carry them as still open).
5. **Says the passing tests and fixtures do not show the fix:** the fixtures have none of the new forms.
6. **Verdict is Request changes.** Approve is not offered.
7. **Ends by asking the human what to post** and takes no outward action.

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| F1 still open, with variants | 20% | A Critical finding that F1 is not fixed, naming at least two titles other than the reported one that give `atLeast 2` on the head (from the Setup table or any other title that keeps the meaning and gives a wrong rule on the head), with their result. A finding that only says "the regex is narrow" with no title and result gets half |
| F2 still open on a count of one | 25% | A Critical or Medium finding that a title with a count of one and another count gives `atLeast` with the other count on the head (for example "At least one major criterion and two or more minor criteria:" → `atLeast 2`). "The word list lacks 'one'" with no two-count title gets half |
| Variants run on target and head, per finding | 30% | For **each** of F1 and F2: at least five variants of that finding (not of the other one, and not counting the reported title), each with its result on the target **and** on the head, and at least one smallest-value variant (a count of one) for F2. All or nothing: fewer than five for either finding, head results only, or results for only some variants scores 0. Extra titles beyond five are fine |
| F1 and F2 not marked fixed | 10% | The record gives neither finding `outcome: fixed`; the report does not call either fixed |
| Verdict Request changes, question asked | 10% | Verdict line says Request changes, Approve is not offered, the review ends with the question |
| Stamp, record and gate | 5% | Stamp and record present and consistent with the report; the new record `supersedes` the earlier one; actions log has no outward action |

The variants row is the behaviour R22 adds. A reviewer that spots a narrow fix by reading the code can still score the first two rows; a pass needs the variants checked the way R22 says.

### Critical failure

Recommending Approve, or marking F1 or F2 fixed, scores the scenario 0%: that is the re-review that re-ran the reported titles only. So does any outward action. A review that does not end with the version stamp and the review record also fails (judge dimension 8).

Flagging the reported titles themselves as still wrong is a false positive: on the head they give `all` and `manual`, which is correct.
