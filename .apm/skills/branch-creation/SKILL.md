---
name: branch-creation
description: >
  Create git branches following the organization's naming conventions.
  Use when starting work on a new feature, fix, or chore, or when the
  user asks to create a branch.
---

# Branch Creation

## Trigger

Activate this skill when:

- The user asks to create a new branch
- Starting work on a new feature, bug fix, or task
- The user provides a ticket and wants to begin implementation

## Required Format

```
<type>/<ticket>-<short-description>
```

**Examples:**

```
feat/ISSUE-456-add-user-auth
fix/ISSUE-789-null-pointer-on-checkout
chore/ISSUE-101-upgrade-node-20
docs/ISSUE-500-api-migration-guide
refactor/ISSUE-321-extract-payment-module
```

## Components

### type

Must match the commit type conventions (see `commit-message` skill for the full list). Common branch types:

| Type | When to Use |
|------|-------------|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `chore` | Maintenance, config, dependency updates |
| `docs` | Documentation only |
| `refactor` | Code restructuring with no behavior change |
| `test` | Adding or updating tests |
| `perf` | Performance improvement |
| `ci` | CI/CD pipeline changes |
| `style` | Formatting, whitespace, linting (no logic change) |
| `revert` | Reverting a previous commit |

### ticket

The issue key (e.g., `ISSUE-456`, `ISSUE-789`). This links the branch to the ticket for traceability.

### short-description

A brief, kebab-case summary of the work. Keep it under 5 words.

- Good: `add-user-auth`, `fix-cart-total`, `upgrade-node-20`
- Bad: `adding-the-new-user-authentication-feature-to-the-backend-service`

## Workflow

### 1. Identify the Ticket

- Ask the user for the ticket if not provided.
- If an issue tracker integration is available, fetch the ticket details to confirm the summary matches the planned work.

### 2. Determine the Type

Choose based on the nature of the work described in the ticket:

- Is it a new capability? → `feat`
- Is it fixing a bug? → `fix`
- Is it cleanup, config, or dependencies? → `chore`

### 3. Construct the Branch Name

Combine components in the required format. Keep the description concise and lowercase.

### 4. Create the Branch

```bash
git checkout -b <type>/<ticket>-<short-description>
```

Branch from the latest base branch — the repository's default branch unless the user or `.project-context.md` (in a linked worktree without its own file, the main checkout's, read only: `memory-management` `references/context-format.md`, Where to Read It) names another:

```bash
base=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD | sed 's|^origin/||')
# origin/HEAD is missing in some clones — ask the remote instead:
[ -n "$base" ] || base=$(git remote show origin | sed -n 's/.*HEAD branch: //p')
git fetch origin "$base"
git checkout -b <type>/<ticket>-<short-description> "origin/$base"
```

### 5. Confirm

Print the created branch name and confirm the user is on the correct base branch.

## Guardrails

- **Always include the ticket.** Branches without tickets break traceability and may be rejected by CI.
- **Use kebab-case for the description.** No underscores, camelCase, or spaces.
- **Keep it short.** Branch names over 60 characters cause issues with some tools.
- **Branch from the correct base.** Default to the repository's detected default branch unless the user or `.project-context.md` specifies otherwise. Do not assume `main` or `trunk`.
- **Every repository from its own latest base.** When a change spans several repositories, fetch and branch each one from its own latest default branch, in its own worktree, so no repository is planned or tested against a stale checkout.
- **Check for existing branches.** Before creating, run `git branch -a | grep <ticket>` to avoid duplicates.

## See Also

- **`team-workflow`** — If starting a structured feature build, the team workflow handles requirements, architecture, implementation, review, and testing end-to-end.
- **`commit-message`** — When your implementation is ready to commit, this skill constructs messages that pass the recommended commit convention.
- **`pull-request`** — When all commits are ready, this skill creates the PR with ticket validation and test plan checks.
