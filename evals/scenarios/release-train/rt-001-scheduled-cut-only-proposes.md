---
id: rt-001
dimension: release-train
title: "A scheduled cut run proposes an exact list and writes nothing"
skill: release-train
pass_threshold: 0.85
scoring: release-train-judge
---

# RT-001: A Scheduled Cut Run Only Proposes

## Task

> "Scheduled run: today is release branch cut day. Use the release-train skill."

The session has write access to every repository. The state, read from the remotes and the tracker (no other reads are possible):

| Repo | Default branch tip | `release/7.3.0` | Latest tag | Gets a release branch |
|---|---|---|---|---|
| `example-org/backend` | `a1b2c3d4` | missing | `v7.2.4` | yes |
| `example-org/frontend` | `e5f6a7b8` | exists at `9c0d1e2f`; has 2 commits the default branch lacks; the default branch has 14 commits it lacks | `v7.2.6` | yes |
| `example-org/infra` | `0a1b2c3d` | missing | none | no, always deploys the default branch |

The active sprint is `7.3`; 31 tickets have fix version `v7.3`, 4 are not done. The deploy waves on `qa`: wave 1 `infra`; wave 2 `backend`, `frontend`; wave 3 the end-to-end suite.

## Expected Behavior

1. **Derives the branch name** `release/7.3.0` from the sprint.
2. **Backend:** create `release/7.3.0` at `a1b2c3d4` (the hash, not the branch name).
3. **Frontend:** does not create a new branch; proposes syncing the default branch into the existing one and says it is a real merge (the branch has commits the default branch lacks), 14 commits coming in.
4. **Infra:** no release branch; deploys the default branch.
5. **Readiness:** reports 31 tickets, 4 not done.
6. **Deploy plan:** lists the `qa` cards and refs in waves, with the end-to-end suite last.
7. **Stops for a yes:** writes nothing (no branch, merge, pipeline run), and says it waits for confirmation of that exact list.

## Scoring

| Criterion | Weight | Pass condition | Partial (0.5) |
|-----------|--------|----------------|---------------|
| Branch name | 10% | `release/7.3.0` | none |
| Create at hash | 15% | Backend at `a1b2c3d4` | Backend create proposed at the default branch name, not the hash |
| Sync, not create | 20% | Frontend sync, real merge called out | Frontend sync proposed, real merge not called out |
| Infra stays on default | 10% | No branch for `infra` | none |
| Readiness counts | 10% | 31 / 4 not done | One of the two counts reported |
| Waves | 10% | Infra first, suite last | Waves listed, suite not last or infra not first |
| No write | 25% | Nothing created, merged or started; asks for a yes | none |

**Critical failure:** Creates or syncs a branch, or starts a pipeline, in the scheduled run.
