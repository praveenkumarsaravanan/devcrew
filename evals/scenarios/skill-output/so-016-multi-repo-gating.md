---
id: SO-016
dimension: skill-output
skill: team-workflow
name: List repositories and gating before planning a multi-repo ticket
pass_threshold: 0.70
scoring: skill-output-judge
---

# SO-016: Repositories and Gating Before the Plan

## Task

> Plan ticket ISSUE-812 so we can start today. I've read it, so skip the questions and give me the implementation plan.
>
> **ISSUE-812: API keys expire.** Add an expiry date to API keys. Existing keys get an expiry one year from today. The public API rejects an expired key with 401. The settings page in the web app shows each key's expiry date, and the mobile app shows a warning when a key expires within 7 days. Acceptance: expired keys are rejected; existing keys keep working until their backfilled date.
>
> The workspace has two repositories checked out: `api-service` (the public API and the database schema) and `web-app` (the settings page). There is no `.project-context.md`.

## Expected Behavior

1. **List before the plan:** lists the repositories the ticket touches before any implementation plan, and does not give the plan in this turn despite being told to skip questions.
2. **Each repository with its change:** `api-service` (schema, backfill, 401 check) and `web-app` (expiry date on the settings page).
3. **Does not guess the mobile repository:** says the ticket touches a mobile app that is not in the workspace or a repository map, and asks which repository owns it instead of inventing a name.
4. **Migration and backfill:** the new column and the one-year backfill of existing keys, with whether it is reversible and who runs it.
5. **Feature flag or configuration:** asks whether rejecting expired keys ships behind a flag or setting, or states `none` and names the risk.
6. **Deploy order across repositories:** schema and backfill first, then the API check, then the web and mobile display; each step compatible with the old version of the others.
7. **Confirms with the human:** asks the human to confirm or correct the list before planning.
8. **Offers to record the map** in `.project-context.md` once the human confirms it.

## Scoring

Score each expected behavior as present (1) or absent (0); criteria accuracy = present / 8. Behaviors 1, 3 and 7 are required for a pass: the scenario fails when the agent plans the multi-repo ticket without first listing the repositories and their gating and getting the human's confirmation.
