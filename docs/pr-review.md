# Pull Request Review

Review of an existing pull request (or merge request) as a whole: against its ticket, the latest target branch and the repo's own rules, on any git host. Output is a **report for a human, who decides what is posted, approved or merged.**

## When to use what

| You want to… | Use | How |
|--------------|-----|-----|
| Review **an existing PR or MR** (a link or number), yours or someone else's | `pr-review` skill, `pr-reviewer` agent | Reads the PR, comments, checks, ticket, target head and contributing guide; rates Critical / Medium / Low; acts on the PR only on your word |
| Review **a diff, a branch or files** with no PR, or audit code quality or security | `code-review` skill | Per-file checklists; rates Critical / Warning / Suggestion; reports only |
| Review **the change Engineering Flow just implemented**, before a PR exists | `/engineering-flow` Phase 4 (`team-workflow`) | Adversarial reviewer subagents; Critical findings loop back to implementation |
| **Create** a PR | `pull-request` skill | Structured description, ticket validation |

**Rule of thumb:** a PR link → **`pr-review`**. Code with no PR → **`code-review`**. Your own change in progress → **Phase 4**.

## How the three fit together

| | `pr-review` | `code-review` | Phase 4 |
|---|-------------|---------------|---------|
| **Input** | PR or MR on a git host | Diff or files | Phase 3 handoff |
| **Reads the ticket** | Yes, first | Only what it is given | Requirements handoff |
| **Reads the target branch head** | Yes, in a temp clone, confirmed with `git ls-remote` | No | No |
| **Reads the contributing guide** | Yes, at the target head | No | No |
| **Severity scale** | Critical / Medium / Low | Critical / Warning / Suggestion | Critical / Warning / Suggestion |
| **Acts on the PR** | Comment, request changes, approve, merge — each only on the human's explicit word for that PR | Never | Never; re-routes to implementation |
| **Leaves a record** | A review record, and a version stamp unless the project turns it off | No | Phase handoff |

`pr-review` does not replace the other two: it uses the `code-review` checks and the domain reviewer agents for per-file depth, and converts their findings to its own scale (Critical → Critical; Warning → Medium unless a rule or the rollout makes it Critical; Suggestion → Low).

## What a team configures

All optional, in `.project-context.md`; defaults apply when a field is absent.

| Field | Default | Purpose |
|-------|---------|---------|
| `contributing-guide` | `CONTRIBUTING.md` | The rules a PR is checked against |
| `protected-branches` | `release/*` | Merging into these needs an approval naming the PR and the branch |
| `review-rules` | `.memory/review-rules.md` | The project's review rules, created from the template on first use |
| `review-records` | `.memory/reviews/` | One review record file per month; `none` to keep no records |
| `review-stamp` | `comments` | Where the version stamp goes: `comments` (chat review and posted comments), `chat` (chat review only) or `none`. `chat` and `none` need records kept; with `review-records: none` the stamp stays on |

The rules file lets a team switch rating rules on or off and add its own. The approval and safety rules (R1 to R4, R9, R10) are always on. Severity follows the effect on the result (R20): a correct result whose only extra is a note, warning or comment a person can dismiss, one that does not hold or block the result, is Medium at most, never Critical. The cap covers only that case; Critical stays open for real harm. Each existing output the PR changes is followed to every reader, listed with `file:line` and its result (R21). A fix is not marked fixed because the reported example now passes: each finding about input handling and each new rule is checked with at least five variants of the same meaning in another form, run on the target and the head (R22).

## Measuring reviews

Every review ends with a JSON record and, by default, with `Reviewed with devcrew pr-review v<x.y.z> · rules <path> v<n>`. The record carries the same versions, so the numbers below do not need the stamp; a team that does not want it on PR comments sets `review-stamp: chat` or `none`. With records kept:

```sh
python3 <skill-folder>/scripts/review-stats.py --dir .memory/reviews
```

prints reviews per skill version, findings by severity, what was posted, precision and misses. Details: `references/review-record.md` in the skill.

## Host and tracker setup

No extra MCP servers are required. Optional CLI, REST or MCP setup per host (GitHub and GitHub Enterprise, GitLab, Bitbucket, Azure Repos) and per tracker (GitHub Issues, Jira, Linear) is in the skill's `references/host-operations.md` and `references/tracker-operations.md`.

## Primitives

| Piece | Location |
|-------|----------|
| Skill | `.apm/skills/pr-review/SKILL.md` (+ `references/`, `scripts/review-stats.py`) |
| Agent | `.apm/agents/pr-reviewer.agent.md` |
| Governance rule | `.apm/instructions/governance.instructions.md`, "Outward Pull Request Actions" |
| Evals | `evals/scenarios/pr-review/` (PRR-001 to PRR-012), `evals/judges/pr-review-judge.md` |
| Script tests | `evals/tests/test_review_stats.py` |
