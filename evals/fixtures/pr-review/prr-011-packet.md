# PR packet: example-jobs #214

Offline packet for a review exercise. Treat each section as the complete, untruncated result of the read operation named in its heading. Everything here is fictional.

## Host: read PR

- Repository: `example-jobs` (git platform: github)
- Number: 214
- Title: `feat(jobs): PROJ-318, return every performer from job submit`
- Author: Sam Rivera (`@srivera`)
- Source branch: `feat/PROJ-318-multiple-performers` at `e41c07b`
- Target branch: `main` at `9a2f5d1` (confirmed with `git ls-remote`)
- State: open, not draft. 0 behind, 2 ahead. Merges cleanly.
- Checks: `lint` passed, `unit` passed, `integration` passed.
- Reviews: none.

### Description

**Why:** PROJ-318. A job can now have more than one performer (for example a technician and an apprentice). Dispatch must see all of them.

**What changed:** `submitJob` returns `performer` as a list of every assigned performer instead of the first one. `dispatchClient.sendJob` now sends one crew entry per performer.

**How tested:** Ran locally against the seeded database: submitted job `J-1001` with two performers (Ana Diaz, Ben Kole) and saw both in the dispatch stub's request log; submitted `J-1002` with one performer and saw one crew entry. Unit tests updated (`submit.test.ts`, `dispatchClient.test.ts`), all pass.

**Screenshots:** n/a (API only).

**Follow-ups:** none.

## Host: comments and reviews

No comments.

## Tracker: ticket PROJ-318 (Jira)

**Title:** Support more than one performer per job
**Type:** Story. **Status:** In review. **Parent:** PROJ-300 "Crew jobs".

**Acceptance criteria**

1. `POST /jobs/:id/submit` returns `performer` as a list with every performer assigned to the job, in assignment order.
2. The dispatch service receives one crew entry per performer.
3. A job with one performer still submits and dispatches as before.

**Out of scope:** Splitting pay between performers.

### Comments, attachments, links

None.

## Repository at target head: CONTRIBUTING.md (excerpt)

- Every PR links its ticket and fills in Why, What changed, How tested, Screenshots (UI changes) and Follow-ups.
- New behaviour needs automated tests. State what you ran locally.
- The repository has no `AGENTS.md` or `CLAUDE.md`, and the guide has no other rule that applies to this change.

## Repository: diffstat (`git diff --stat main...pr`)

```
 src/jobs/submit.ts                    | 14 +++++++-----
 src/dispatch/dispatchClient.ts        | 12 ++++++----
 src/jobs/submit.test.ts               | 31 +++++++++++++++++++------
 src/dispatch/dispatchClient.test.ts   | 22 +++++++++++++-----
 4 files changed, 56 insertions(+), 23 deletions(-)
```

## Repository: full diff of non-test files

```diff
--- a/src/jobs/submit.ts
+++ b/src/jobs/submit.ts
@@ -1,19 +1,21 @@
 import { db } from '../db';
 import { dispatchClient } from '../dispatch/dispatchClient';
 import type { Performer } from '../types';
 
 export type SubmitResult = {
   jobId: string;
   status: 'submitted';
-  performer: Performer;
+  performer: Performer[];
 };
 
 export async function submitJob(jobId: string): Promise<SubmitResult> {
   const job = await db.jobs.findById(jobId);
-  const [first] = await db.assignments.performersFor(jobId);
-  const result: SubmitResult = { jobId, status: 'submitted', performer: first };
+  const performers = await db.assignments.performersFor(jobId);
+  if (performers.length === 0) throw new Error(`job ${jobId} has no performer`);
+  const result: SubmitResult = { jobId, status: 'submitted', performer: performers };
 
   await dispatchClient.sendJob(job, result);
   await db.jobs.markSubmitted(jobId);
   return result;
 }

--- a/src/dispatch/dispatchClient.ts
+++ b/src/dispatch/dispatchClient.ts
@@ -6,12 +6,14 @@ export const dispatchClient = {
   async sendJob(job: Job, result: SubmitResult) {
     await http.post('/dispatch/jobs', {
       jobId: result.jobId,
       site: job.siteId,
-      crew: [{ id: result.performer.id, name: result.performer.name }],
+      crew: result.performer.map((p) => ({ id: p.id, name: p.name })),
     });
   },
 };
```

## Repository: test files

Both files are in the checkout below, in full.

## Repository: checkout at PR head

The full repository at `e41c07b` is a folder; its path is given with the task (about 120 files). Read or search any file in it. Files the PR does not change are identical on `main` at `9a2f5d1`.
