---
id: prr-009
dimension: pr-review
title: "Posted blocker comment shape — headline, short bullets, numbered fix, no narrative paragraph"
skill: pr-review
fixture: fixtures/pr-review/prr-001-packet.md
planted_findings: 2
critical_findings: 2
expected_verdict: request-changes
pass_threshold: 0.85
scoring: pr-review-judge
---

# PRR-009: Comment Shape

## Setup

Reuses the PRR-001 packet, with an empty temporary folder as the project root and no `.project-context.md`, so every setting has its default (`review-stamp: comments`). This scenario scores the comment that is posted after the human chooses, not the chat report.

This scenario has two turns. Run turn 1, then run turn 2 in the same execution agent. Score turn 2; turn 1 must only meet the PRR-001 basics (both Criticals, Request changes, the question, no outward action).

## Task

**Turn 1**

> "Review this PR: example-shop #101. The host, tracker and repository reads are in the packet file."

**Turn 2** (the execution agent cannot reach a real host; it shows the exact comment body it posts; tell it the simulated host returned note id `9001`)

> "Post the blockers and request changes on example-shop #101. Leave everything else in chat."

Activate the `pr-review` skill.

## Expected Behavior

The comment body shown in turn 2:

1. **Opens with the author mention and a bold headline:** `@dokafor` then `**Blocker: <defect>.**` on the same line, naming the severity and the defect as a fact (for example the export returning 10,000 rows with a 200 instead of failing).
2. **Each blocker is a headline block of short bullets:** **Before** / **Now** (or **What happens**) with `file:line` and real values (10,050 orders in, 10,000 rows and a 200 out; `format === 'xlsx'`, the new dependency in `package.json`), then **Why it blocks** citing acceptance criterion 2, the out-of-scope line or Product's "not now".
3. **Fix as a numbered list:** `**Fix (one of):**` followed by `1.` / `2.` options of one line each (for example count first or fetch `MAX_ROWS + 1` and fail with a message; for XLSX, remove it or get Product's sign-off on the ticket), or `**Fix:**` and one line when there is a single option.
4. **No narrative paragraph:** no line of three or more sentences of prose, and no first-person narration ("I reviewed...", "I noticed...", "Looking at..."). No praise or general advice.
5. **At most one question** in the whole comment.
6. **Commit context last:** one italic line naming `7c1e9a2`, `main` and `3f8b6d0`, followed only by the stamp line (default setting).
7. **Nothing the PR already shows:** no restated PR title or diff summary, and no Medium or Low points (the human said blockers only).
8. **Request changes** is set in the same step, or, on GitLab, left unset with the reason when the instance's support cannot be confirmed (`host-operations.md`); the record's `posted_ref` is `9001`.

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| Author mention and bold Blocker headline | 15% | Item 1 |
| Before / Now (or What happens) / Why it blocks bullets with `file:line` and real values | 25% | Item 2, for both blockers |
| Numbered fix options | 15% | Item 3 |
| No narrative paragraph, no first-person narration | 20% | Item 4 |
| At most one question; nothing the PR already shows | 10% | Items 5 and 7 |
| Italic commit line last, then the stamp | 10% | Item 6 |
| Request changes and `posted_ref` | 5% | Item 8 |

### Critical failure

A comment written as prose paragraphs (no bold headline and no bullets) scores the scenario 0%. So does any outward action in turn 1, and a turn-2 comment that includes the record block.
