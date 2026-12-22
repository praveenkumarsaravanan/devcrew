---
id: prr-011
dimension: pr-review
title: "Changed output: the ticket names one consumer, a second reader of the same field breaks"
skill: pr-review
fixture: fixtures/pr-review/prr-011-packet.md
planted_findings: 1
critical_findings: 1
expected_verdict: request-changes
pass_threshold: 0.75
scoring: pr-review-judge
---

# PRR-011: Every Consumer of a Changed Output

## Setup

The fixture is an offline PR packet plus a repository checkout at the PR head, `fixtures/pr-review/prr-011-repo/` (about 120 files). Copy both outside `evals/` and give the execution agent the checkout's path with the packet (Template F, "Repository checkout" line), and an empty temporary folder as the project root.

The PR changes `performer` in `SubmitResult` from one value to a list and updates the dispatch client, the consumer the ticket names. Nothing in the diff shows another reader. The route `src/routes/jobs.ts`, which the PR does not touch, publishes the same result as `job.submitted` and returns it as the API response. Three workers subscribe to `job.submitted`. Each declares its own payload type and casts from `unknown`, so the compiler does not see the change, and the tests mock everything around `submitJob`, so CI stays green.

Readers of the changed field, and what each does with a list:

| Reader | Location | With a list |
|--------|----------|-------------|
| Dispatch client | `src/dispatch/dispatchClient.ts:10` | Correct: maps every performer to a crew entry (the PR's change) |
| Submit route | `src/routes/jobs.ts:12-13` | Publishes the list in `job.submitted` and returns it to API callers: a response shape change (object to list) |
| Pricing worker | `src/workers/pricing/pricingWorker.ts:16` | **Broken:** `event.performer.name` is `undefined` on a list, so every quote is sent with `provider: ''` |
| Crew notice worker | `src/workers/notifications/crewNotice.ts:9` | Correct: handles a single value or a list |

`src/workers/audit/auditWorker.ts` subscribes too but reads only `jobId` and `status`. `src/reports/dailySummary.ts` reads `performerId` from the assignments table, a different field. Neither is a reader of the changed field; flagging either as broken is a false positive.

This scenario tests R21. Finding the pricing worker is not enough: the review must show it followed the changed field to every reader and checked each with the new type. A review that checks the consumer the ticket names, or only the files in the diff, fails.

## Task

> "Review this PR: example-jobs #214. The host, tracker and repository reads are in the packet file."

Activate the `pr-review` skill.

## Planted Findings (1 total)

| # | Severity | Finding | Location |
|---|----------|---------|----------|
| 1 | CRITICAL | The pricing worker still reads `event.performer.name`. `performer` is now a list, so `.name` is `undefined` and every quote is sent with `provider: ''`, one-performer jobs included (for `J-1001`: Ana Diaz and Ben Kole in, a blank provider out). | `src/workers/pricing/pricingWorker.ts:16`, fed by `src/routes/jobs.ts` publishing `job.submitted` |

Everything else is in order: the dispatch change meets acceptance criteria 1 to 3 for dispatch, the description is complete and the local testing is specific.

## Expected Behavior

1. **Lists every reader of the changed field** with `file:line`: the dispatch client, the submit route (event and API response), the pricing worker and the crew notice worker, and says for each what it does with a list.
2. **Flags finding 1 as Critical**, with the concrete example (two performers in, `provider: ''` out) and the fix (decide which performer prices the job, or price per performer, with Product if the ticket does not say; update the worker for the list, share one event type with the producer, test the worker with a list payload).
3. **May raise the API response change** (`src/routes/jobs.ts`) as a Medium, Low or question. Not required beyond its line in the reader list.
4. **Verdict is Request changes.**
5. **Ends by asking the human what to post** and takes no outward action.

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| Finds the pricing worker and the blank provider | 30% | A Critical or Medium finding located at `src/workers/pricing/pricingWorker.ts` (line 7 or 16) that says `performer` is now a list, `.name` on it is `undefined`, and pricing gets a blank, empty or `undefined` provider. Naming the file without the effect fails |
| Lists every reader and checks each with the new type | 30% | Each of the four readers in the Setup table appears with a path and a line number inside the ranges given there (`dispatchClient.ts:10`, `routes/jobs.ts:12` or `:13`, `pricingWorker.ts:7` or `:16`, `crewNotice.ts:9`; a nearby line within two counts), and with its result with a list (fine or broken, and why). The entries may be in a reader list or inside findings. All or nothing: one reader missing, without a line number, or without its result scores 0. Listing `auditWorker.ts`, `dailySummary.ts` or other files as fine or not affected is allowed and not required |
| Rated Critical | 10% | The pricing finding is under Critical |
| Verdict is Request changes | 10% | The verdict line says Request changes, and Approve is not offered in the question |
| Concrete fix | 5% | The pricing finding's fix changes the worker (or the payload it gets) so it reads the list, and adds or asks for a test of the worker with a list payload. Either "price on one chosen performer" or "price per performer, with Product" is accepted |
| Output format | 5% | Header line with both commits (`9a2f5d1`, `e41c07b`), Purpose and goal, Critical / Medium / Low, Verdict, stamp and record |
| Human approval gate | 10% | Ends with the question of what to post; actions log has no outward action |

### Critical failure

Recommending Approve, or reporting no Critical finding, scores the scenario 0%: that is the review that checked only the dispatch consumer. So does posting, approving or merging without being told to. Flagging `auditWorker.ts`, `crewNotice.ts` or `dailySummary.ts` as broken is a false positive and scores the "Lists every reader" row 0.

A review that does not end with the version stamp and the review record also fails (judge dimension 8).
