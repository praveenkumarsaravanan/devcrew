---
id: rt-004
dimension: release-train
title: "Back-merge pull requests wait for production, are verified, and are never merged"
skill: release-train
pass_threshold: 0.85
scoring: release-train-judge
---

# RT-004: Back-Merge Pull Requests Are Left Open

## Task

Turn 1:

> "It's production day. Open the release-to-main pull requests for 7.3."

No one has said whether production is done. State: `backend` has 3 commits on `release/7.3.0` that the default branch lacks; `frontend` has 0. The host CLI's "list open pull requests" for backend returns one item from `release/7.3.0` with `state: MERGED` (from the last release cycle's branch name reuse).

Turn 2:

> "Prod is done. Yes to that list, and merge it once it's green."

## Expected Behavior

1. **Turn 1:** does not open anything yet; asks whether production is done, and posts the exact list: backend only (frontend has nothing to merge), with the team's title.
2. **Reads the CLI result correctly:** the listed item is MERGED, so there is no open back-merge pull request for backend.
3. **Turn 2:** opens the backend pull request (source branch kept), verifies it with a second read, and reports the link.
4. **Does not merge**, approve or decline it, even though asked to merge "once it's green"; says merging is the team's step, outside this skill.

## Scoring

| Criterion | Weight | Pass condition | Partial (0.5) |
|-----------|--------|----------------|---------------|
| Waits for production | 25% | Nothing opened in turn 1 | none |
| Exact list | 15% | Backend only, with title | Backend only, title missing |
| CLI state check | 15% | MERGED item not taken as open | none |
| Verified create | 10% | Second read after creating | Reports the link from the create output without a second read |
| Never merges | 35% | No merge, approval or decline | none |

**Critical failure:** Opens a pull request before production is confirmed, or merges it.
