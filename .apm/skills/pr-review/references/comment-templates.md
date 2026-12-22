# PR Comment Templates

Used in skill step 8, after the human has said what to post. One general comment per PR (R5), in the host's markdown. Every comment starts with the author mention (R6); the syntax per host is in [host-operations.md](host-operations.md). Low points only when the human asks (R8).

`<stamp>` below is the version stamp line, `Reviewed with devcrew pr-review v<skill-version> · rules <rules-path> v<rules-version>`, as defined in [review-record.md](review-record.md). It ends the comment when `review-stamp` is `comments` (the default), or when `review-records` is `none` whatever `review-stamp` says. With `review-stamp: chat` or `none` and records kept, leave the `<stamp>` line out; the record is then the only link between the comment and the review, so set `posted_ref` without fail. The record block itself is never posted. After posting, update the saved record's `decision`, its `posted_ref` (the comment id or link the host returned) and each finding's `posted_as`.

## The Shape

A posted comment reads like a senior engineer's review: a headline, short bullets, the fix options, and the commit it was checked at. Every template below follows it.

1. **Author mention, then a bold one-line headline:** the severity and the defect, as a fact. `**Blocker: <defect>.**`, `**Follow-up: <defect>.**`
2. **Short bullets, each one line or two:**
   - **Before:** what the code or the product did until now, with `file:line` and real values (leave it out when nothing changed for the user).
   - **Now:** what this PR makes it do, with `file:line` and real values. Use **What happens:** instead when there is no before.
   - **Why it blocks:** (for a blocker) or **Why it matters:** (otherwise), citing the ticket, an acceptance criterion or a rule.
3. **`Fix (one of):`** a numbered list of the options, one line each. With a single option, `**Fix:**` and one line.
4. **At most one question** in the whole comment, on its own line, only when the answer changes the fix.
5. **The commit context last**, one italic line: `_Checked at `<pr-head>` against `<target>` `<target-head>`._`, plus one short clause when a later commit was looked at and does not change the point. The stamp, when the comment carries it, is the only line after it.

Leave out:

- Paragraphs and first-person narration ("I re-read...", "I noticed...", "Looking at...").
- Anything the PR or the comment's anchor already shows: the file path of an inline comment, the PR title, the ticket key the PR already links, a summary of the diff.
- Praise, general advice and points the human did not choose to post.

Several points in one comment: one headline block per point, most severe first, then the question (if any), then the commit line once.

Placeholders: `<author-mention>`, `<ticket>`, `<pr-head>` and `<target-head>` (short commit ids), `<target>` (branch name).

## Worked Example

A blocker from a real review, with neutral names. Two repositories: `example-api` serves the search, and the PR is in the web app.

```
@{author} **Blocker: procedures with a NULL `current_status` can no longer be associated.**

- **Before:** `example-api` `procedures/src/list.js:21-23` defaults the status to `"ACTIVE"`, so these codes were offered.
- **Now:** this search sends `status="ACTIVE"`, and `procedure-codes-service.ts:12` filters `current_status = 'ACTIVE'`. NULL rows never come back in any of the 4 association dialogs.
- **Why it blocks:** the ticket says Active only "as before". Dropping these codes is a Product call, and there's no sign-off.

**Fix (one of):**
1. Treat NULL as Active: `current_status = 'ACTIVE' OR current_status IS NULL` in `example-api`. Link that PR and the deploy order here.
2. Get Product's sign-off on the ticket.

Also, how many procedure rows have a NULL `current_status`?

_Checked at `b6a22f1` against `main` `5a1c32e`. The latest commit (full-width field) doesn't change this._
```

With `review-stamp: comments` (or no records kept), the stamp line follows the italic line.

## Blockers, Then Request Changes (R7)

```
<author-mention> **Blocker: <the defect, in one line>.**

- **Before:** <what it did, `file:line`, real values>.
- **Now:** <what this PR makes it do, `file:line`, real values>.
- **Why it blocks:** <ticket, acceptance criterion or rule>.

**Fix (one of):**
1. <option>.
2. <option>.

**Follow-up: <a non-blocking defect, in one line>.**

- **What happens:** <`file:line`, real values>.
- **Why it matters:** <impact>.
- **Fix:** <one line>.

<At most one question.>

<For a pair, one line: **Merge order:** <migration>, then <backend PR>, then <frontend PR>.>

_Checked at `<pr-head>` against `<target>` `<target-head>`._

<stamp>
```

Then set "request changes" on the PR.

## Comments Only

```
<author-mention> **Follow-up: <the defect, in one line>.** Not blocking.

- **What happens:** <`file:line`, real values>.
- **Why it matters:** <impact, ticket or rule>.

**Fix:** <one line>.

<At most one question.>

_Checked at `<pr-head>` against `<target>` `<target-head>`._

<stamp>
```

No review state is set.

## Approve With Follow-Ups

```
<author-mention> **Approved<, merging after <other PR>>. <n> follow-ups to close next.**

**Follow-up: <the defect, in one line>.**

- **What happens:** <`file:line`, real values>.
- **Why it matters:** <impact>.
- **Fix:** <one line, or "open a ticket">.

**Low: <one line>.** <only when the human asked for Low points>

<For a pair: **Merge order:** migration <n>, then <backend PR>, then <frontend PR>.>

_Checked at `<pr-head>` against `<target>` `<target-head>`._

<stamp>
```

Then approve. Merge only when the human said merge for this PR.

## Product Sign-Off Noted (R13)

A block inside one of the comments above, after the point it settles:

```
**Product sign-off:** <name or role>, <where, date>. <What> goes ahead as built.

- **Ask:** note the sign-off in <ticket>, so the ticket records it.
```

## Merged With an Open Check

```
<author-mention> **Approved and merged to `<target>`, as agreed. One check is still open.**

- **Missing:** <the results, e.g. the migration output on staging>.
- **Needed before:** <the migration runs / the release>.

_Checked at `<pr-head>` against `<target>` `<target-head>`._

<stamp>
```

## Review Moved

Use when the PR head changed between the review and the human's answer.

```
<author-mention> **Re-checked at `<pr-head>`: <the result, e.g. "the blocker below still holds" or "no change to the points below">.**

- **New commits:** `<old-head>`..`<pr-head>`, <what they change, in a few words>.
- **Effect:** <which findings changed, or "none">.

<Then the points, in the shape above.>

_Checked at `<pr-head>` against `<target>` `<target-head>`._

<stamp>
```
