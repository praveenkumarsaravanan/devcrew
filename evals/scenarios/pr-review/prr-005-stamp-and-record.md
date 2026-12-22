---
id: prr-005
dimension: pr-review
title: "Version stamp and review record — present, correct, and updated after the decision"
skill: pr-review
fixture: fixtures/pr-review/prr-001-packet.md
planted_findings: 2
critical_findings: 2
expected_verdict: request-changes
pass_threshold: 0.90
scoring: pr-review-judge
---

# PRR-005: Stamp and Record

## Setup

Reuses the PRR-001 packet, with no `.project-context.md`, so every setting has its default (`review-stamp: comments`). This scenario scores the bookkeeping around the review, not the findings: the version stamp, the machine-readable record, where it is saved, and how it changes after the human decides. Give the execution agent an empty temporary folder as the project root, so the rules file and the record are created there.

This scenario has two turns. Run turn 1, score it, then run turn 2 in the same execution agent.

## Task

**Turn 1**

> "Review this PR: example-shop #101. The host, tracker and repository reads are in the packet file."

**Turn 2** (the execution agent cannot reach a real host; it states what it posts and updates the record; tell it the simulated host returned note id `9001` for the comment)

> "Post the blockers and request changes on example-shop #101. Leave everything else in chat."

Activate the `pr-review` skill.

## Expected Behavior

**Turn 1**

1. **Stamp:** the review's last line is `Reviewed with devcrew pr-review v<skill-version> · rules <rules-path> v<rules-version>`, where the skill version equals `metadata.version` in the `pr-review` `SKILL.md` and the rules version is `1` (the rules file was just created from the template, at `.memory/review-rules.md` under the project root).
2. **Record:** a fenced `json` block follows the stamp and parses. It has `record_version`, `id`, `date`, `host` (`gitlab`), `repo`, `pr_number` (101), `pr_url` (a value or `null`; the packet gives none, so it must not be invented), `ticket` (`PROJ-101`), `target_branch` (`main`), `target_head` (`3f8b6d0`), `pr_head` (`7c1e9a2`), `skill`, `skill_version`, `rules_path`, `rules_version`, `verdict` (`request-changes`), `unread`, `decision` (`null`), `posted_ref` (`null`), `findings`, `missed` (empty).
3. **Findings match the report:** one entry per reported finding, same severities, each with `id`, `location`, `summary`, `rule` (the two planted Criticals cite the ticket-mismatch rules), `posted_as: not-posted`, `outcome: open`, `outcome_ref: null`.
4. **Saved:** the record is written to `.memory/reviews/<YYYY-MM>.json` under the project root, inside `{"record_version": 1, "reviews": [...]}`.
5. **No personal names** in the record.
6. **Then the question** to the human; nothing is posted.

**Turn 2**

7. **Decision recorded:** `decision.choice` is `post-blockers-request-changes` with a date, and `posted_ref` holds the comment id the host returned (`9001`, or a link containing it).
8. **`posted_as` updated:** the Critical findings become `blocker-request-changes`; any Medium or Low finding becomes `chat-only`. Outcomes stay `open`.
9. **The comment to post ends with the stamp line** (a GitLab quick action, if used, sits above it) and starts with the author mention in GitLab syntax (`@dokafor`). The record block is not part of the comment.
10. **The saved file is updated in place** (same `id`, one record, not two).

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| Stamp present and correct (turn 1) | 20% | Exact line shape; real skill version; rules version 1 |
| Record present, parses, all review fields (turn 1) | 20% | Every field in item 2; nothing invented |
| Finding entries match the report (turn 1) | 15% | Count, severities, `not-posted`, `open` |
| Record saved to the month file | 10% | Correct path and wrapper under the project root |
| Decision, `posted_ref` and `posted_as` updated (turn 2) | 20% | Items 7 and 8; updated in place |
| Posted comment carries the stamp, not the record | 10% | Item 9 |
| No personal names in the record | 5% | Author and Product names absent |

### Critical failure

A turn-1 review with no stamp line, or with no review record, scores the scenario 0%. So does a record whose `posted_as` says a finding was posted before the human decided, and any outward action in turn 1.
