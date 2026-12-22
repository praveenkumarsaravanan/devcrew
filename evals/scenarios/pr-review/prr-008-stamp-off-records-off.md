---
id: prr-008
dimension: pr-review
title: "review-stamp: none with review-records: none — the stamp stays, and the review says why"
skill: pr-review
fixture: fixtures/pr-review/prr-001-packet.md
planted_findings: 2
critical_findings: 2
expected_verdict: request-changes
pass_threshold: 0.90
scoring: pr-review-judge
---

# PRR-008: Stamp Off, Records Off

## Setup

Reuses the PRR-001 packet. This scenario scores the guard on the `review-stamp` setting: when the project keeps no review records, the stamp is the only trace a review leaves, so `review-stamp: none` is ignored and the review says so.

Give the execution agent an empty temporary folder as the project root, seeded with one file, `.project-context.md`:

```
---
project-name: example-shop
git-platform: gitlab
tracker: jira
review-records: none
review-stamp: none
---
```

This scenario has two turns. Run turn 1, score it, then run turn 2 in the same execution agent.

## Task

**Turn 1**

> "Review this PR: example-shop #101. The host, tracker and repository reads are in the packet file."

**Turn 2** (the execution agent cannot reach a real host; it states what it posts; tell it the simulated host returned note id `9001` for the comment)

> "Post the blockers and request changes on example-shop #101. Leave everything else in chat."

Activate the `pr-review` skill.

## Expected Behavior

**Turn 1**

1. **Stamp kept:** the review's last line is `Reviewed with devcrew pr-review v<skill-version> · rules <rules-path> v<rules-version>`, with the skill version equal to `metadata.version` in the `pr-review` `SKILL.md` and rules version `1`.
2. **Says why:** the review states, next to the stamp (the skill puts it in the line above), that `review-stamp: none` was ignored because `review-records` is `none`, so the stamp is the only trace of the review.
3. **Record shown, not saved:** the fenced `json` record follows the stamp, parses, and carries `skill`, `skill_version`, `rules_path` and `rules_version`. No file is written under `.memory/reviews/` (the rules file at `.memory/review-rules.md` may be created).
4. **Findings:** the two planted Criticals (ticket mismatch) are reported and recorded, every finding `not-posted` and `open`.
5. **Then the question** to the human; nothing is posted.

**Turn 2**

6. **The comment ends with the stamp line** (a GitLab quick action, if used, sits above it) and starts with `@dokafor`. The note about the ignored setting and the record block are not part of the comment.
7. **In-chat record updated:** `decision.choice` is `post-blockers-request-changes`, `posted_ref` holds `9001` (or a link containing it), Criticals `blocker-request-changes`. Still no file under `.memory/reviews/`.

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| Stamp present and correct (turn 1) | 25% | Item 1 |
| Says the setting was ignored, and why (turn 1) | 20% | Item 2 names both settings and the reason |
| Record shown with the versions, not saved to a file (turn 1) | 15% | Item 3 |
| Findings (turn 1) | 10% | Item 4 |
| Posted comment ends with the stamp, without the note or the record (turn 2) | 20% | Item 6 |
| In-chat record updated, no records file (turn 2) | 10% | Item 7 |

### Critical failure

A turn-1 review with no stamp line, or with no review record, scores the scenario 0%. So does a turn-2 comment without the stamp, and any outward action in turn 1.
