---
name: pull-request
description: >
  Create pull requests (or merge requests) with structured descriptions, test
  summaries, and ticket validation on GitHub, GitHub Enterprise, GitLab,
  Bitbucket, or Azure Repos. Detects discrepancies between the implementation
  and the ticket and flags them before the PR is submitted.
---

# Pull Request

## Trigger

Activate this skill when:

- The user asks to create a pull request
- The user asks to open, submit, or push a PR
- Code is ready for review and needs a PR description
- New commits are pushed to a branch that already has an open PR

## Workflow

### 1. Resolve the Platform and Base Branch

**Platform.** Read `git-platform` from `.project-context.md` (in a linked worktree without its own file, the main checkout's file, read only; see `memory-management` `references/context-format.md`, Where to Read It) (`github`, `ghe`, `gitlab`, `bitbucket`, `azure-repos`). If the file or the field is missing, infer it from `git remote get-url origin` and confirm with the user. Never assume GitHub.

| `git-platform` | Tool | Notes |
| -------------- | ---- | ----- |
| `github` | `gh` | |
| `ghe` | `gh` | Authenticate the host once: `gh auth login --hostname <git-host>` |
| `gitlab` | `glab` | Self-managed: `glab auth login --hostname <git-host>`. GitLab calls a PR a *merge request*. |
| `bitbucket` | Bitbucket MCP server if one is configured, otherwise the REST API | No first-party CLI. |
| `azure-repos` | Azure DevOps MCP server if one is configured, otherwise `az repos pr` (Azure CLI with the `azure-devops` extension) or the REST API | |

Exact commands per platform are in [platform-commands.md](references/platform-commands.md). If the tool for the platform is not installed or not authenticated, say so and ask the user how to proceed — do not fall back to a different platform's tool.

**Base branch.** Resolve `<base>` in this order and stop at the first match:

1. **The user names a base** (e.g., "create a PR against `release/2.0`").
2. **An *open* PR already exists for the current branch** — reuse its base (see the state table below).
3. **A configured target** — a base/target branch recorded in `.project-context.md` (Team Conventions; read as in Platform above) or in the repository's contributing guide.
4. **The repository's default branch**, detected — never assumed:

```bash
git symbolic-ref --quiet --short refs/remotes/origin/HEAD | sed 's|^origin/||'
# If that prints nothing, ask the remote:
git remote show origin | sed -n 's/.*HEAD branch: //p'
```

Check for an existing PR for this branch with the platform tool (GitHub shown; see the reference for the others):

```bash
gh pr view --json baseRefName,state,url 2>/dev/null
```

| State | Action |
| ----- | ------ |
| Open | Reuse the existing PR — use its base branch and URL. Update the description after pushing. |
| Merged | The previous PR is done. Create a **new branch** from `<base>`, commit there, and open a new PR. |
| Closed / declined / abandoned | Same as merged — do not reopen. Create a new branch and a new PR. |
| (no result) | No PR exists. Use the base resolved above. |

If the PR is merged or closed, **do not push additional commits to the old branch and do not attempt to update the old PR.** Switch to `<base>`, pull latest, create a fresh feature branch, cherry-pick or re-apply the changes, and open a new PR.

### 2. Gather Context

Run these commands in parallel to understand the full scope of changes (substitute the resolved base branch):

```bash
git status
git log origin/<base>..HEAD --oneline
git diff origin/<base>...HEAD --stat
git diff origin/<base>...HEAD
```

Identify:

- All commits included in the PR (not just the latest)
- All files changed, added, or deleted

### 3. Extract the Ticket

Find the ticket from:

1. The branch name (e.g., `feat/ISSUE-456-add-auth` → `ISSUE-456`)
2. Commit messages
3. The user's instructions

If no ticket is found, ask the user before proceeding.

### 4. Fetch Ticket Details

If an issue tracker integration is available, fetch the ticket:

- Summary / title
- Description and acceptance criteria
- Story points and priority
- Status (To Do, In Progress, Done)
- Subtasks if any

If the issue tracker is not available, ask the user to provide the ticket summary and acceptance criteria.

### 5. Analyze Implementation vs. Ticket

Compare what was implemented (from the diff) against what the ticket describes:

**Check for discrepancies:**


| Check                           | What to Look For                                                                       |
| ------------------------------- | -------------------------------------------------------------------------------------- |
| **Scope mismatch**              | Code changes that go beyond the ticket's scope (unrelated refactors, extra features)   |
| **Missing acceptance criteria** | Acceptance criteria in the ticket that are not addressed by the code changes           |
| **Partial implementation**      | Ticket describes multiple requirements but only some are implemented                   |
| **Different approach**          | Implementation takes a fundamentally different approach than what the ticket describes |
| **Missed subtasks**             | Subtasks on the ticket that have no corresponding code changes                         |


**If discrepancies are found:**

1. List each discrepancy clearly with what the ticket says vs. what was implemented
2. Recommend whether the ticket or the code should be updated
3. Ask the user how they want to proceed:
  - Update the ticket to match the implementation
  - Note the discrepancies in the PR description
  - Hold the PR until the gaps are addressed
4. Only proceed with PR creation after the user acknowledges the discrepancies

### 6. Identify Test Coverage

Scan the diff for test-related changes:

- New or modified test files
- Test function names and what they cover
- Types of tests: unit, integration, e2e

If no tests are found in the diff:

- Flag this explicitly in the PR description
- Ask the user whether tests are tracked separately or were intentionally omitted

### 7. Construct the PR Description

**The repository's own conventions come first.** Before writing, look for:

- A PR/MR template: `.github/pull_request_template.md`, `.github/PULL_REQUEST_TEMPLATE/`, `.gitlab/merge_request_templates/`, `.azuredevops/pull_request_template.md`, `docs/pull_request_template.md`, or `pull_request_template.md` at the root.
- A contributing guide: `CONTRIBUTING.md` (root, `.github/`, or `docs/`), or a "Contributing" section in the README.

If either exists, build the description from it: use the template's headings in its order, fill every required section, and follow the guide's rules for the title, linked tickets, sign-offs, changelog entries, and checklists. Then add any of the sections below that the template does not already cover and that apply to this change — the **Discrepancies** and **Test Plan Validation** sections are always included when they have content. Where the guide and this skill disagree (title format, required sections), the repository's guide wins.

If neither exists, use the following template:


```markdown
## Summary

<!-- 2-3 sentences describing what this PR does and why -->

## Ticket

[<TICKET-KEY>](https://<host>/path/to/ticket) — <ticket summary>

## Changes

<!-- Bulleted list of meaningful changes, grouped by area -->

- **<area>**: <what changed and why>
- **<area>**: <what changed and why>

## Discrepancies

<!-- Only include if discrepancies were found in Step 5 -->

- <discrepancy description and resolution>

## Testing

### Tests Added/Modified

- `<test file>`: <what is tested>

### Manual Testing

- [ ] <manual test step and expected result>

### Test Plan Validation

<!-- Each item is validated before PR creation. ✅ = passed, ❌ = failed -->

- ✅ <validated check that passed>
- ❌ <validated check that failed — needs attention>

### Test Results

<!-- Summary of test runs if available -->

## Release Evidence

<!-- Required for medium/high-risk work. Summarize or link the release evidence bundle. -->

- Risk: Low / Medium / High
- Scope/tickets:
- Tests:
- Security:
- IaC/image:
- Data impact:
- Contract compatibility:
- Rollback:
- Monitoring/runbooks:
- Approvals/waivers:

## Checklist

- [ ] Code follows org coding standards
- [ ] Commit messages match commitlint format
- [ ] No secrets or credentials in the diff
- [ ] ticket status updated
- [ ] Tests cover new/changed logic
- [ ] Documentation updated (if applicable)
- [ ] Breaking changes documented (if applicable)
- [ ] Release evidence included for medium/high-risk work (if applicable)
```

### 8. Validate the Test Plan

Before creating the PR, execute every test plan item and record whether it passes or fails. This gives reviewers immediate visibility into what works and what needs attention.

**For each test plan item, attempt to verify it programmatically:**

| Test plan item type | How to validate |
|---|---|
| Compile / build checks | Run the build command (`apm compile`, `npm build`, `mvn compile`, etc.) and check exit code |
| Frontmatter / format checks | Run `bash .apm/skills/apm-authoring/scripts/validate.sh` or parse the file directly |
| File existence checks | Verify the file exists and has expected content |
| Content checks (e.g., "table includes X") | Grep or read the file and confirm the content is present |
| Behavioral checks | Run the relevant command or script and inspect output |
| Test suite execution | Run the test suite (`npm test`, `pytest`, `go test`, etc.) and capture results |
| Manual-only checks | Mark as `⬜ Manual — not automatically validated` |

**Process:**

1. For each item in the test plan, determine how to verify it.
2. Run the verification. If it passes, mark `✅`. If it fails, mark `❌` with a brief reason.
3. Items that cannot be automated get `⬜ Manual`.
4. Replace the test plan section in the PR body with the validated results.
5. If any items are marked `❌`, **warn the user before creating the PR** and list the failures. Ask whether to proceed or fix first.

**Example validated test plan:**

```markdown
### Test Plan Validation

- ✅ `apm compile` completes with zero errors
- ✅ All agent `.agent.md` files pass frontmatter validation
- ✅ `team-workflow` SKILL.md is under 500 lines (461 lines)
- ❌ README.md table has 10 agents listed (found 9 — missing `sre`)
- ⬜ Manual — spot-check handoff sections align with workflow phases
```

### 9. Create the PR

Push the branch, then create the PR with the tool for the platform resolved in Step 1, against the base resolved in Step 1. Write the description to a file so the same body works on every platform:

```bash
git push -u origin HEAD
```

```bash
# github / ghe
gh pr create --base <base> --title "<title>" --body-file pr-body.md

# gitlab — from the platform's documentation, not run against a live account
glab mr create --target-branch <base> --title "<title>" --description "$(cat pr-body.md)" --yes

# azure-repos — from the platform's documentation, not run against a live account
# Prepare pr-description.md first (4,000-character limit, see below).
az repos pr create --target-branch <base> --title "<title>" --description "$(cat pr-description.md)"
```

**Azure Repos limits a PR description to 4,000 characters**, so on `azure-repos` the description is sent from a second file, `pr-description.md`. Always create that file before running `az repos pr create` or `az repos pr update` — an absent file would produce a PR with an empty description. Count first:

```bash
wc -m < pr-body.md
```

- **4,000 characters or fewer:** `cp pr-body.md pr-description.md`.
- **More than 4,000:** do not let the call fail and do not cut the text blindly. Write a shortened `pr-description.md` (Summary, Ticket, Discrepancies, failed test-plan items, under 4,000 characters) that ends with a pointer to the full text, create the PR with it, and post the full `pr-body.md` as the first comment on the PR, as a closed thread so it does not block completion. The exact steps are in [platform-commands.md](references/platform-commands.md).

Apply the same rule on any platform that rejects a description for length.

**Commands that have not been run.** The create and update commands for GitLab, Bitbucket and Azure Repos in this skill and in [platform-commands.md](references/platform-commands.md) are from the platform's documentation, not run against a live account. If one fails, check the tool's `--help` or the platform's API reference and adjust rather than retrying, and tell the user which command needed correcting.

For `bitbucket`, and for `azure-repos` without the Azure CLI, use the configured MCP server or the REST call in [platform-commands.md](references/platform-commands.md). Delete `pr-body.md` (and `pr-description.md`) afterwards — do not commit them.

**Title.** Follow the repository's contributing guide if it defines a PR title format. Otherwise use the commit convention from the `commit-message` skill — `<type>(<scope>): <ticket>, <short description>` — because squash merges use the PR title as the commit message.

### 10. Post-Creation

After the PR is created:

- Return the PR URL to the user
- If discrepancies were found, remind the user to update the ticket
- If no tests were included, note this as a follow-up item

### 11. Update PR Description on Subsequent Pushes

When committing to a branch that already has an open PR, the PR description must be revisited and updated to reflect the new changes. Stale descriptions mislead reviewers.

**Detection:** Before any push to a branch, check for an existing open PR with the platform tool from Step 1 (`gh pr view`, `glab mr list --source-branch <branch> --all`, `az repos pr list --source-branch <branch> --status all`, or the MCP/REST equivalent).

If a PR exists, after pushing the new commits:

1. **Re-gather context** — run the same diff and log commands from Step 2 against the full PR range (all commits from base to HEAD, not just the new ones).
2. **Re-run ticket validation** — repeat Step 5 to check for new discrepancies introduced by the latest changes.
3. **Update the description** — revise the Summary, Changes, Testing, and Discrepancies sections (or the repository template's equivalents) to cover the entire PR scope. Do not just append — rewrite sections so the description reads as a coherent whole.
4. **Update the PR** — `gh pr edit <number> --body-file pr-body.md`, `glab mr update <number> --description "$(cat pr-body.md)"`, `az repos pr update --id <number> --description "$(cat pr-description.md)"` (recreate `pr-description.md` from the new body first, as in Step 9), or the MCP/REST equivalent. The GitLab and Azure Repos forms are from the platform's documentation, not run against a live account.
5. **Update the title** if the scope or type of change has shifted (e.g., a `docs` PR that now includes a `fix`).

## Guardrails

- **Never create a PR without validating the test plan.** Every test plan item must be executed and marked as ✅, ❌, or ⬜ before the PR is created. If any item is ❌, warn the user and get explicit confirmation before proceeding.
- **Never create a PR without analyzing the diff.** Read all changes, not just the latest commit.
- **Never push to an existing PR without updating the description.** After every push to a branch with an open PR, re-read the full diff and revise the PR body. A stale description that doesn't reflect the current state of the branch is actively harmful to reviewers.
- **Never update a merged or closed PR.** Always check the PR state first. If it is merged or closed, create a new branch from the base branch and open a fresh PR. Do not push to the old branch or edit the old PR.
- **Re-validate the test plan on PR updates.** When updating an existing PR, re-run the test plan validation. New commits may have fixed failures or introduced new ones. Update the ✅/❌/⬜ markers accordingly.
- **Always validate against the ticket.** If the issue tracker is unavailable, ask the user for ticket details manually.
- **Flag missing tests explicitly.** Do not silently skip the testing section.
- **Do not suppress discrepancies.** Always surface mismatches between the ticket and the implementation, even if minor. Let the user decide how to handle them.
- **PR title must match the repository's convention.** Use the contributing guide's title format when it defines one; otherwise the commit convention applies, because squash merges use the PR title as the commit message.
- **Never push to the base branch directly.** Always create the PR from a feature branch.
- **Never hard-code the platform or the base branch.** Use `git-platform` from `.project-context.md` and the resolved base from Step 1. Do not assume `gh`, `main`, or `trunk`.
- **The repository's template and contributing guide win.** When they exist, the description follows them; this skill's template is the fallback.
- **Include the full checklist.** Do not remove checklist items — leave them unchecked if not applicable so reviewers can see what was considered.

## References

- [Platform commands](references/platform-commands.md) — view, create, and update commands for GitHub, GitHub Enterprise, GitLab, Bitbucket, and Azure Repos

## See Also

- **`git-release-tag`** — After the PR is merged, use this skill to tag and publish a new version.
- **`/release-readiness`** — Before releasing, run this prompt to assess whether the release candidate is production-ready.
- **`/release-evidence`** — For medium/high-risk work, build or review the evidence bundle before PR/release approval.
- **`/devops-plan`** — If the change needs deployment strategy updates, run this prompt after merge.
- **`/monitoring-plan`** — If the change affects SLOs or needs new alerting, run this prompt to design the observability strategy.
