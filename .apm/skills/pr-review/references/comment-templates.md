# PR Comment Templates

Used in skill step 8, after the human has said what to post. One general comment per PR (R5), in the host's markdown. Every comment starts with the author mention (R6); the syntax per host is in [host-operations.md](host-operations.md). Plain words: each point says what is wrong with a real example, and the fix. Low points only when the human asks (R8).

`<stamp>` below is the version stamp line, `Reviewed with devcrew pr-review v<skill-version> · rules <rules-path> v<rules-version>`, as defined in [review-record.md](review-record.md). It ends the comment when `review-stamp` is `comments` (the default), or when `review-records` is `none` whatever `review-stamp` says. With `review-stamp: chat` or `none` and records kept, leave the `<stamp>` line out; the record is then the only link between the comment and the review, so set `posted_ref` without fail. The record block itself is never posted. After posting, update the saved record's `decision`, its `posted_ref` (the comment id or link the host returned) and each finding's `posted_as`.

Placeholders: `<author-mention>`, `<ticket>`, `<pr-head>` and `<target-head>` (short commit ids), `<target>` (branch name).

## Blockers, Then Request Changes (R7)

```
<author-mention> review of <ticket> at `<pr-head>`, against `<target>` at `<target-head>`.

**Blocker: <one-line title>.**
<What goes wrong, with a real example.>
Fix: <the fix>.

**Also to address:**

- **<title>.** <What and why>. Please <fix>.

<Merge note for a pair, e.g. "The frontend PR is approved and will be merged together with this one once it is updated.">

<stamp>
```

Then set "request changes" on the PR.

## Comments Only

```
<author-mention> review of <ticket> at `<pr-head>`, against `<target>` at `<target-head>`. Not blocking; please look at these:

- **<title>.** <What, with an example>. Please <fix>.

<stamp>
```

No review state is set.

## Approve With Follow-Ups

```
<author-mention> review of <ticket> at `<pr-head>`, against `<target>` at `<target-head>`. Approving<, and merging after <other PR>>; please close these next:

- **<title>.** <What, with an example>. Please <fix or open a ticket>.
- **Low:** <only when asked>.

<Merge order for a pair: migration <n>, then <backend PR>, then <frontend PR>.>

<stamp>
```

Then approve. Merge only when the human said merge for this PR.

## Product Sign-Off Noted (R13)

```
**Product sign-off:** <name or role> signed off on the decisions in <ticket> (<where, date>), so <what> goes ahead as built. Please note the sign-off in <ticket> so the ticket records it.
```

## Merged With an Open Check

```
<author-mention> approving and merging to `<target>` as agreed. Please post <the missing results> before <the migration runs / the release>.

<stamp>
```

## Review Moved

Use when the PR head changed between the review and the human's answer.

```
<author-mention> the PR moved from `<old-head>` to `<pr-head>` after my review. I have re-read the new commits: <what changed in the findings, or "no change to the points below">.

<stamp>
```
