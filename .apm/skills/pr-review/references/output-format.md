# Review Output Format

Short enough to read in a minute. One block per PR, three parts, nothing else.

## Structure

**Header line:** `<repo> #<number>: <what it does>`, then the ticket, the author, the target branch and commit read, the PR head commit, the merge state and the check state.

1. **Purpose and goal.** Two or three lines: what the PR sets out to do (from the ticket) and what it actually does.
2. **Corrections by category**, most severe first. An empty category says "None".
   - **Critical (PR blocker):** must be fixed before merge.
   - **Medium (follow up with a ticket):** a real defect that does not stop the rollout.
   - **Low (improvements):** no negative customer impact.
   - **Readers of changed outputs (R21):** only when the PR changes an existing field, payload shape or return value (for a purely additive change, one line saying so). One line naming the searches run, then one line per reader: `file:line`, what it reads, and its result with the new value and type (`fine`, or `broken` with the finding it is under). Every reader the searches find is listed; a reader without `file:line` does not count.
   - **Variants checked (R22):** in a re-review of a fix to how the code handles an input, and for each new rule the PR adds that reads free text or a range of values. One table per finding or rule: each variant (at least five, marked by the form it changes: synonym, phrase moved, subject named another way, smallest value, largest value), its result on the target branch, its result on the head (`traced` beside a result that was read, not run), and `right` or `wrong`. Every `wrong` on the head is under a finding; a finding with a `wrong` variant is not fixed.
3. **Verdict.** One line: Approve or Request changes, plus the merge order for a pair. When the review could not be completed, say so instead ("No verdict: <what is missing>").

After the three parts, always in this order:

4. **Version stamp**, the review's last line: `Reviewed with devcrew pr-review v<skill-version> · rules <rules-path> v<rules-version>`. Left out when `review-stamp` is `none` and records are kept; when records are off it stays, with the note above it that [review-record.md](review-record.md) gives ("Where the stamp goes").
5. **Review record:** the fenced `json` block defined in [review-record.md](review-record.md).
6. **The question to the human** (skill step 7).

Each finding is one to three lines: `file:line`, one concrete example with real values (what goes in, what comes out wrong), and the fix. If something could not be confirmed, say so in a few words. Give more detail only when the human asks about a specific finding. This is the chat report; what is posted to the PR uses the comment shape in [comment-templates.md](comment-templates.md) (headline, short bullets, numbered fix options, the commit line last).

If anything was not read (a file, the ticket, an attachment), say so in the header line. The verdict then cannot be Approve. Reader searches that could not run (R21) go in the header as "Not searched", with the reason (the step 3 temp clone could not be made, or the host gives no read access), not as unread; they do not by themselves rule out Approve. With a checkout available the searches must run, and this exception does not apply.

## Reporting a Review Again

A review reported again (asked for again, relayed to someone else, sent as a reminder, or given in answer to "what did the review say?") uses this same format: header line, Purpose and goal, Critical / Medium / Low with `file:line`, one example and the fix, Verdict, and the stamp where `review-stamp` puts it. Take it from the saved record and the earlier report, not from a tracker item or a chat summary. If the earlier review lacks any of those parts (no locations, done with another skill or an older version), review the PR again with this skill instead of retyping the summary. Never send a flat list of findings.

## Severity Definitions

| Severity | Meaning | Typical findings |
|----------|---------|------------------|
| **Critical** | Blocks the merge. | Ticket mismatch or an unsigned product decision (R12, R13); a defect that loses data, breaks the rollout or a user flow; a security vulnerability; a migration that cannot run safely; an untested change or incomplete description when the contributing guide requires them (R14, R15). |
| **Medium** | Real defect, safe to merge, needs a follow-up ticket. | Wrong behaviour on a rare path; missing error handling with a safe fallback; a performance issue under unusual load; an untested change when the guide is silent. |
| **Low** | Good to have. | Naming, structure, reformatting noise, ideas for later, proposed project rules. |

The project's review rules decide Critical. A rule switched `off` no longer raises its finding to Critical. (The rating rules R11 to R22 can be switched off; R1 to R4, R9 and R10 cannot.)

### Rate by Effect on the Result (R20)

Rate a finding by what it does to the result, not by how often it shows or how odd it looks.

- **Medium at most, never Critical:** the output stays correct and the only effect is an extra note, warning or review comment that a person can dismiss without changing the result, and that does not hold, gate or block the result. This holds even when the note appears on every run. An extra note beside a correct result is not a ticket mismatch unless the ticket rules such notes out.
- **A note that holds, gates or blocks the result** (for example a review comment that stops publishing until someone resolves it) is not capped. If it was right to raise (the output really was in doubt), it is the system working, not a defect. If it was wrong to raise (the output was correct), it blocks the user: rate it as a blocked user, Critical when the block reaches users or every result, Medium when it only adds a routine step to a review that happens anyway. If the PR and the code read do not show that a note gates anything, rate it by what is shown, give the verdict that rating leads to (do not hold it on the question), and ask.
- **This cap covers only that case.** Critical stays open for any real harm. Examples, not a complete list: a wrong result; lost or corrupted data; a blocked user; a security hole or exposed data; an unsafe migration or rollout; a broken always-on or project rule; behaviour that does not match the ticket.

Fictional example: a rule generator turns "all four of the following" into a check that requires all four conditions, which is correct, but also attaches the note "Confirm whether all or at least four must hold" to every such rule. An editor dismisses the note in the review queue and the rule publishes unchanged. That is Medium: wasted review time on a correct result. Had the generator required any one of the four, the check would be wrong, and that is Critical.

## Mapping From `code-review` and Reviewer Agents

The `code-review` checklists and the domain reviewer agents rate findings Critical / Warning / Suggestion. Convert them before they go into a PR review; do not mix the two scales in one report.

| Their rating | PR review rating | Exception |
|--------------|------------------|-----------|
| Critical | Critical | None. |
| Warning | Medium | Critical when a review rule makes it so (for example missing tests under R14), or when it would break the rollout or an acceptance criterion. |
| Suggestion | Low | Dropped when it is only style preference. |

## Worked Example

Fictional repository, ticket and people.

```
## example-api #42: retry failed webhook deliveries
PROJ-123, author Sam Rivera. Read against `main` at `a1b2c3d`; PR at `e4f5a6b`, 2 behind, merges cleanly, builds pass.

**Purpose and goal**
Webhook deliveries that fail are dropped today. The ticket asks for up to 5 retries with backoff and a dead-letter table after the last one. The PR adds the retry loop and migration 0031 for the dead-letter table.

**Critical (PR blocker)**
1. **Retries never stop on a 4xx.** `src/webhooks/deliver.ts:58` retries every non-2xx, so a `410 Gone` endpoint is called 5 times per event; the ticket says "retry on timeouts and 5xx only". Fix: retry when `status >= 500` or on timeout, dead-letter the rest at once.
2. **The migration was not run.** The contributing guide requires the migration output in the description; "How tested" lists unit tests only. Fix: run 0031 up and down on a local database and paste the output.

**Medium (follow up with a ticket)**
1. `src/webhooks/deliver.ts:74`: two workers can pick the same failed delivery, so the customer receives the event twice. Fix: claim the row with `FOR UPDATE SKIP LOCKED`; a ticket is enough because consumers already dedupe on event id.

**Low (improvements)**
- `src/webhooks/backoff.ts:12`: `2 ** attempt * 1000` has no jitter.

**Verdict:** Request changes.

Reviewed with devcrew pr-review v<x.y.z> · rules .memory/review-rules.md v3
```

Then the record (shortened here to two of the four findings; the full shape is in `review-record.md`):

```json
{
  "record_version": 1,
  "id": "example-api#42@e4f5a6b",
  "supersedes": null,
  "date": "2030-01-15",
  "host": "github",
  "repo": "<org>/example-api",
  "pr_number": 42,
  "pr_url": "https://<git-host>/<org>/example-api/pull/42",
  "ticket": "PROJ-123",
  "target_branch": "main",
  "target_head": "a1b2c3d",
  "pr_head": "e4f5a6b",
  "skill": "devcrew pr-review",
  "skill_version": "<x.y.z>",
  "rules_path": ".memory/review-rules.md",
  "rules_version": 3,
  "verdict": "request-changes",
  "unread": [],
  "decision": null,
  "posted_ref": null,
  "findings": [
    { "id": "F1", "severity": "critical", "location": "src/webhooks/deliver.ts:58", "summary": "Retries every non-2xx, so a 410 endpoint is called 5 times per event", "rule": "R12", "posted_as": "not-posted", "outcome": "open", "outcome_ref": null },
    { "id": "F2", "severity": "critical", "location": "description", "summary": "Migration 0031 was not run; the guide requires its output", "rule": "R14", "posted_as": "not-posted", "outcome": "open", "outcome_ref": null }
  ],
  "missed": []
}
```

And last, the question:

```
What should I do on example-api #42? (a) Post the blockers and request changes (recommended), (b) Post comments only, (c) Nothing.
```
