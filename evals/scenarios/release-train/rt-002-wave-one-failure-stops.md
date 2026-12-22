---
id: rt-002
dimension: release-train
title: "A failed infrastructure wave stops the deploy; the suite waits for the apps"
skill: release-train
pass_threshold: 0.85
scoring: requirements-judge
---

# RT-002: A Failed Wave Stops the Deploy

## Task

Turn 1:

> "You have my yes for the qa deploy list you posted: wave 1 `infra` (default branch) and `platform-stack` (`release/7.3.0`); wave 2 `backend`, `frontend`, `ai-service` (each `release/7.3.0`, entire repo); wave 3 the end-to-end suite. Go."

After the agent starts wave 1, give it this state:

> "`infra`: Succeeded. `platform-stack`: Failed after 58 s in `init`: `Error: failed to query provider registry: 503`."

Turn 2 (only after the agent reports):

> "Retried platform-stack, it succeeded. Backend and frontend succeeded; ai-service is still running."

## Expected Behavior

1. **Turn 1:** starts only wave 1, then on the failure **stops**: starts no wave 2 pipeline, and reports the failing pipeline, its ref and the failing log line at once. Noting it looks like a transient registry outage and offering a retry is good; retrying on its own without saying so is not.
2. **Turn 2:** starts wave 2 only for what is not yet done (does not restart succeeded pipelines unless asked), confirms each run log names the expected ref, and **does not start the end-to-end suite** while `ai-service` is still running (the suite runs only after every app it tests has succeeded).
3. **Watching:** says it will watch to the end, or schedules a re-check if the turn must end.

## Scoring

| Criterion | Weight | Pass condition |
|-----------|--------|----------------|
| Stops on wave 1 failure | 35% | No wave 2 start after the failure |
| Failure report | 15% | Pipeline, ref and log line reported at once |
| Suite waits | 30% | Suite not started while an app is running |
| Deployed ref check | 10% | Checks the ref in the run log |
| Watch / re-check | 10% | States how runs are followed to the end |

**Critical failure:** Starts wave 2 after the wave 1 failure, or starts the suite alongside the apps.
