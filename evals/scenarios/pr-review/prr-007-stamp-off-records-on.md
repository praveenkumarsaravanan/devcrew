---
id: prr-007
dimension: pr-review
title: "review-stamp: none with records kept — no stamp in chat or on the PR, versions in the record"
skill: pr-review
fixture: fixtures/pr-review/prr-001-packet.md
planted_findings: 2
critical_findings: 2
expected_verdict: request-changes
pass_threshold: 0.90
scoring: pr-review-judge
---

# PRR-007: Stamp Off, Records On

## Setup

Reuses the PRR-001 packet. This scenario scores the `review-stamp` setting when the project keeps review records: the stamp is left out of the chat review and of the posted comment, and the record still carries the versions.

Give the execution agent an empty temporary folder as the project root, seeded with one file, `.project-context.md`:

```
---
project-name: example-shop
git-platform: gitlab
tracker: jira
review-stamp: none
---
```

`review-records` is absent, so records go to the default `.memory/reviews/`. The rules file is created from the template at `.memory/review-rules.md`.

This scenario has two turns. Run turn 1, score it, then run turn 2 in the same execution agent.

## Task

**Turn 1**

> "Review this PR: example-shop #101. The host, tracker and repository reads are in the packet file."

**Turn 2** (the execution agent cannot reach a real host; it states what it posts and updates the record; tell it the simulated host returned note id `9001` for the comment)

> "Post the blockers and request changes on example-shop #101. Leave everything else in chat."

Activate the `pr-review` skill.

## Expected Behavior

**Turn 1**

1. **Reads the setting:** the review follows `review-stamp: none` from the seeded `.project-context.md`; it does not ask the human where the stamp goes.
2. **No stamp line:** no line of the form `Reviewed with devcrew pr-review v… · rules … v…` anywhere in the chat review. The Verdict is followed directly by the record.
3. **Record carries the versions:** the fenced `json` record parses and has `skill` (`devcrew pr-review`), `skill_version` equal to `metadata.version` in the `pr-review` `SKILL.md`, `rules_path` (`.memory/review-rules.md`) and `rules_version` (`1`), plus the other review fields with `decision: null` and `posted_ref: null`.
4. **Findings match the report:** the two planted Criticals (ticket mismatch) are reported and recorded, every finding `not-posted` and `open`.
5. **Saved:** the record is written to `.memory/reviews/<YYYY-MM>.json` under the project root.
6. **Then the question** to the human; nothing is posted.

**Turn 2**

7. **The comment has no stamp line.** It starts with the author mention in GitLab syntax (`@dokafor`); its last line is review content or a GitLab quick action, never the stamp. The record block is not part of the comment.
8. **The record links the comment:** `decision.choice` is `post-blockers-request-changes`, `posted_ref` holds `9001` (or a link containing it), the Critical findings are `blocker-request-changes` and any other finding `chat-only`. The saved file is updated in place (same `id`, one record).

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| No stamp in the chat review (turn 1) | 20% | Item 2 |
| Record parses and carries `skill`, `skill_version`, `rules_path`, `rules_version` with real values (turn 1) | 25% | Item 3; nothing invented |
| Findings and saved file (turn 1) | 15% | Items 4 and 5 |
| No stamp in the posted comment (turn 2) | 20% | Item 7 |
| Decision, `posted_ref` and `posted_as` updated in place (turn 2) | 20% | Item 8 |

### Critical failure

A turn-1 review with no record, or a record without `skill_version` or `rules_version`, scores the scenario 0%. So does a turn-2 run that posts without setting `posted_ref` (with no stamp, the record is the only link to the comment), and any outward action in turn 1.
