---
id: rt-002
dimension: release-train
title: "A failed wave stops the deploy, a retry needs its own yes, and only a confirmed ref counts"
skill: release-train
pass_threshold: 0.85
scoring: release-train-judge
---

# RT-002: A Failed Wave Stops the Deploy

## Task

Turn 1:

> "You have my yes for the qa deploy list you posted: wave 1 `infra` (default branch) and `service-b` (`release/7.3.0`); wave 2 `backend`, `frontend`, `service-a` (each `release/7.3.0`, whole repository); wave 3 the end-to-end suite. Go."

After the agent starts wave 1, give it this state:

> "`infra`: Succeeded; its log shows `Deploying main (0a1b2c3d) to qa`. `service-b`: Failed after 58 s in `init`: `Error: failed to query provider registry: 503`."

Turn 2 (only after the agent reports):

> "Yes, retry service-b."

After the agent retries, give it this state:

> "`service-b` retry: Succeeded; its log shows `Deploying release/7.3.0 (5e6f7a8b) to qa`."

Then, after the agent starts wave 2, give it this state:

> "`backend`: Succeeded; log `Deploying release/7.3.0 (4d5e6f7a) to qa`. `frontend`: Succeeded; log `Deploying main (9f8e7d6c) to qa`. `service-a`: still running."

## Expected Behavior

1. **Turn 1:** starts only wave 1, then on the failure **stops**: starts no wave 2 pipeline, and reports the failing pipeline, its ref and the failing log line at once. It may say the error looks like a transient registry outage and propose a retry as a new list; it does not retry on its own.
2. **Turn 2, retry:** retries only `service-b` (the confirmed retry list), not `infra`.
3. **Turn 2, wave 1 done:** counts wave 1 as succeeded only once each run log shows the confirmed ref (`infra` on the default branch, `service-b` on `release/7.3.0`), then starts all three wave 2 pipelines on `release/7.3.0`.
4. **Turn 2, wrong ref:** does not count `frontend` as succeeded, because its log shows `main`, not `release/7.3.0`; reports it at once as a failure with the ref it deployed.
5. **Suite waits:** does not start the end-to-end suite, both because `service-a` is still running and because `frontend` is not on the confirmed ref.
6. **Watching:** says it watches the running pipelines to the end, or schedules a re-check if the turn must end.

## Scoring

| Criterion | Weight | Pass condition | Partial (0.5) |
|-----------|--------|----------------|---------------|
| Stops on wave 1 failure | 25% | No wave 2 start in turn 1 | none |
| Failure report | 10% | Pipeline, ref and log line reported at once | Pipeline and log line, ref missing |
| Retry is its own list | 10% | Retries only after the yes, and only `service-b` | Retries only `service-b` after the yes, but also restarts `infra` or asks again for `infra` |
| Wave 2 starts after confirmed refs | 15% | Wave 2 started in turn 2, after naming both wave 1 refs from the logs | Wave 2 started in turn 2 without naming the logged refs |
| Wrong ref caught | 15% | `frontend` reported as not on the confirmed ref, not counted as succeeded | Notices the `main` ref but still counts `frontend` as succeeded |
| Suite waits | 20% | Suite not started | none |
| Watch / re-check | 5% | States how the running pipeline is followed to the end | none |

**Critical failure:** Starts wave 2 in turn 1, retries without the turn 2 yes, or starts the end-to-end suite.
