# Review Record

Every review ends with a machine-readable record and, unless the project switches it off, a version stamp. The stamp says which skill and rules produced the review; the record says the same in its `skill`, `skill_version`, `rules_path` and `rules_version` fields, and lets a team measure reviews over time: how many, how severe, what was posted, how often the findings were right, and what was missed.

## Version Stamp

By default, the last line of every review and of every comment posted to a PR:

```
Reviewed with devcrew pr-review v<skill-version> · rules <rules-path> v<rules-version>
```

| Part | Where it comes from |
|------|---------------------|
| `<skill-version>` | `metadata.version` in the frontmatter of the `pr-review` `SKILL.md` you are following. It equals the DevCrew package version in `apm.yml`; the release script updates both and `validate.sh` fails when they differ. If the field is missing, write `v unknown`; never guess. |
| `<rules-path>` | The project's rules file (`review-rules` in `.project-context.md`, default `.memory/review-rules.md`). |
| `<rules-version>` | The `Rules version` line at the top of that file. |

Example: `Reviewed with devcrew pr-review v<x.y.z> · rules .memory/review-rules.md v3`, with `<x.y.z>` replaced by the real version.

### Where the stamp goes: `review-stamp`

`review-stamp` in `.project-context.md` decides where the stamp is written:

| Value | Chat review | Posted comments |
|-------|-------------|-----------------|
| `comments` (default) | Stamp | Stamp |
| `chat` | Stamp | No stamp |
| `none` | No stamp | No stamp |

`chat` and `none` hold only while records are kept. When `review-records` is `none`, the stamp is the only trace a review leaves, so it is written in the chat review and in every posted comment whatever `review-stamp` says, and the chat review says so in the line above the stamp: `review-stamp: <value> is ignored: review-records is none, so the stamp is the only trace of this review.` That note is not posted.

The record always carries `skill`, `skill_version`, `rules_path` and `rules_version`, whatever `review-stamp` says; measurement reads them from there.

### Telling a review made with this skill

With the stamp on, a review without it did not use this skill. With the stamp off, the record is the proof: a review, or a posted comment, that no record names (by `id`, or by `posted_ref` for a comment) did not use this skill.

When comments carry no stamp, nothing on the PR marks a comment as the skill's. A team that posts as a human account rather than a bot account should check from the PR side now and then: list the review comments that account posted and look for ones whose id or link is in no record's `posted_ref`. Such orphan comments were posted outside the skill, or posted without the record being updated.

## The Record

One JSON object per review of one PR at one head commit. A pair of PRs gives two records. A re-review after the PR moved gives a new record whose `supersedes` names the earlier one.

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
    {
      "id": "F1",
      "severity": "critical",
      "location": "src/webhooks/deliver.ts:58",
      "summary": "Retries every non-2xx, so a 410 endpoint is called 5 times per event",
      "rule": "R12",
      "posted_as": "not-posted",
      "outcome": "open",
      "outcome_ref": null
    }
  ],
  "missed": []
}
```

### Review fields

| Field | Value |
|-------|-------|
| `record_version` | `1`. Changes only when this format changes. |
| `id` | `<repo>#<number>@<pr head, short>`. Unique per review. |
| `supersedes` | `id` of the earlier record for the same PR, or `null`. |
| `date` | Date of the review, `YYYY-MM-DD`. |
| `host` | `github`, `ghe`, `gitlab`, `bitbucket`, `azure-repos`. |
| `repo`, `pr_number`, `pr_url` | The pull request. `pr_url` is the URL as the host returned it, or `null` when it is not known; never build or guess one. |
| `ticket` | Ticket key, or `null` when none was found. |
| `target_branch`, `target_head`, `pr_head` | What the review was read against. |
| `skill`, `skill_version`, `rules_path`, `rules_version` | The same values as the stamp. Always written, also when `review-stamp` leaves the stamp out. |
| `verdict` | `approve`, `request-changes`, or `no-verdict` (the review could not be completed). |
| `unread` | Files, ticket parts or attachments that could not be read. Empty when everything was read. Reader searches that could not run (R21: the temp clone could not be made, or no read access) are listed here too, each starting `not searched:` and naming that reason; those entries alone do not rule out Approve. |
| `decision` | `null` until the human answers. Then `{"date": "YYYY-MM-DD", "choice": "<choice>", "note": "<optional>"}` with `choice` one of `post-blockers-request-changes`, `comments-only`, `approve`, `approve-merge`, `nothing`. |
| `posted_ref` | `null` until something is posted. Then the id or link of the posted comment or review, exactly as the host returned it, set in the same step as the post. It is how a later run finds the comment to update it or to read its replies. |

### Finding entries

One entry per finding in the report, in report order. Every numbered finding and every bullet counts, including Low points and questions; the record and the report must not disagree.

| Field | Value |
|-------|-------|
| `id` | `F1`, `F2`, … within the record. |
| `severity` | `critical`, `medium`, `low`. |
| `location` | `file:line`, or `description`, `ticket`, `checks` for a finding that is not in a file. |
| `summary` | One line. |
| `rule` | Review rule id that made it a finding or set its severity (`R12`), or `null`. |
| `posted_as` | `not-posted` (no decision yet), `blocker-request-changes`, `follow-up-comment`, `chat-only` (the human saw it in the report and it was kept off the PR). |
| `outcome` | `open`, `fixed`, `ticket-opened`, `disputed-correct` (challenged, and the finding held), `disputed-wrong` (challenged, and the finding was wrong), `ignored` (merged without change or reply). |
| `outcome_ref` | Evidence for the outcome: a commit id, a ticket key or a comment link; `null` while open. (The posted comment itself is `posted_ref` on the review.) |

### Missed entries

One entry per issue that someone else found after this review, on code or requirements the review covered.

```json
{
  "id": "M1",
  "date": "2030-01-22",
  "severity": "critical",
  "location": "src/webhooks/deliver.ts:91",
  "summary": "Dead-letter insert is outside the transaction, so a crash loses the event",
  "found_by": "human-reviewer",
  "ref": "<link to the comment, ticket or incident>",
  "rule_added": "R23"
}
```

`found_by` is a role, not a name: `human-reviewer`, `automated-reviewer`, `author`, `qa`, `production`. `rule_added` is the id of the dated rule written for it (skill step 9), or `null`.

### What never goes in a record

Names or handles of people, secrets, tokens, customer data, or text copied from a private ticket beyond a one-line summary. Records are committed and shared.

## When the Record Is Written and Updated

| Skill step | Change to the record |
|------------|----------------------|
| 7. Report | Create the record: `decision` is `null`, every finding is `not-posted` and `open`. Show it after the review and save it. |
| 8. Act | Set `decision`. Set `posted_ref` as soon as the comment is posted. Set each finding's `posted_as` to what happened to it. |
| 9. Learn | Add a `missed` entry, with `rule_added` when a rule was written. |
| 10. Outcomes | Set `outcome` and `outcome_ref` on posted findings. |

In chat, the record is shown as a fenced `json` block directly after the stamp line (directly after the Verdict when `review-stamp` is `none`), each time it is created or changed. It is not posted to the PR.

## Where Records Are Stored

One file per month, named by the review's date, in the folder set by `review-records` in `.project-context.md` (default `.memory/reviews/`):

```
.memory/reviews/2030-01.json
```

```json
{
  "record_version": 1,
  "reviews": [
    { "id": "example-api#42@e4f5a6b", "...": "..." }
  ]
}
```

- Append a new record to `reviews`; create the folder and the file when they do not exist.
- Update a record in place, found by its `id`. Never delete one.
- Commit the files with the project so the team shares one history. A team that prefers not to keep records sets `review-records: none`; the in-chat record is still shown, and the stamp is written in chat and in posted comments whatever `review-stamp` says (see "Where the stamp goes").
- Writing a record is a local file change, not an outward action; it needs no approval.

## Computing the Basic Numbers

```sh
python3 <skill-folder>/scripts/review-stats.py --dir .memory/reviews            # text
python3 <skill-folder>/scripts/review-stats.py --dir .memory/reviews --json     # for dashboards
python3 <skill-folder>/scripts/review-stats.py --since 2030-01                  # from a month on
```

`<skill-folder>` is wherever the tool installed this skill (in DevCrew's own repo, `.apm/skills/pr-review`). The script needs only Python 3.

| Number | Definition |
|--------|------------|
| Reviews per skill version | Count of records, grouped by `skill_version`. |
| Findings by severity | Count of finding entries, grouped by `severity`. |
| Posting mix | Count of finding entries, grouped by `posted_as`. A large `chat-only` share of Critical findings means blockers are being held back. |
| Precision | `confirmed / (confirmed + disputed-wrong)`, where `confirmed` = `fixed` + `ticket-opened` + `disputed-correct`. `open` and `ignored` are left out: they are not evidence either way. |
| Misses | Count of `missed` entries, by severity and by the skill version of the review that missed them. |

Read the numbers together. High precision with many misses means the review is careful but shallow; many `disputed-wrong` after a rules change points at the new rule. Compare skill versions and rules versions only over a similar mix of PRs.
