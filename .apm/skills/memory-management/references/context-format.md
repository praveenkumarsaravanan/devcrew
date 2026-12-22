# `.project-context.md` — Canonical Format

This file lives at the **project root** and stores platform configuration, project identity, and team conventions. It is committed to version control and shared across the team.

## Where to Read It

Read `.project-context.md` at the root of the current working tree. In a linked git worktree (`git rev-parse --git-dir` differs from `git rev-parse --git-common-dir`) that has no file of its own, read the main checkout's file instead: the directory above `--git-common-dir`, when that directory is named `.git`. That fallback is read only, and the agent says it used it ("Using `.project-context.md` from the main checkout at `<path>`"). A file in the worktree itself always wins. `scripts/find-context.sh` prints which file to read and where it came from.

Never write to the main checkout's file from a worktree. When a value read through the fallback must change, tell the human and ask whether to change it in the main checkout or create a file in this worktree, which would then win for this worktree only.

## Frontmatter Fields

The file begins with a YAML-style frontmatter block delimited by `---`:

| Field | Type | Description |
|-------|------|-------------|
| `project-name` | string | Human-readable project name |
| `discipline` | enum | `backend` \| `frontend` \| `fullstack` \| `infrastructure` |
| `stack` | string | Freeform technology stack description |
| `tracker` | enum | `github-issues` \| `jira` \| `linear` \| `azure-devops` \| `none` |
| `tracker-project-key` | string | Jira project key (e.g., `PLAT`), or empty |
| `tracker-repo` | string | GitHub repo for issues (e.g., `org/repo`), or empty |
| `execution` | enum | `local` \| `background` \| `async` \| `manual` |
| `git-platform` | enum | `github` \| `ghe` \| `gitlab` \| `bitbucket` \| `azure-repos` |
| `migration-mode` | boolean | `true` during legacy migration, `false` for normal operation |
| `contributing-guide` | string | Optional. Path of the repo's contributing guide. Default `CONTRIBUTING.md` |
| `protected-branches` | string | Optional. Comma-separated branch patterns that need an explicit, per-PR approval to merge into. Default `release/*` |
| `review-rules` | string | Optional. Path of the project's review rules file used by `pr-review`. Default `.memory/review-rules.md` |
| `review-records` | string | Optional. Folder where `pr-review` stores one review record file per month, or `none`. Default `.memory/reviews/` |
| `review-stamp` | enum | Optional. `comments` \| `chat` \| `none`. Where `pr-review` writes its version stamp: in the chat review and posted comments, in the chat review only, or nowhere. `chat` and `none` apply only while `review-records` is not `none`; with no records the stamp stays on. Default `comments` |
| `ui-evidence-posting` | enum | Optional. `ask` \| `standing`. `standing` lets `testing` post UI evidence comments (only those) without asking each time; record who granted it and the date under Notes. Set to `ask` or remove the field to revoke. Default `ask` |
| `repositories` | block | Optional. The repository map `team-workflow` Phase 1 uses to list the repositories a ticket touches and how each change is gated (keys below). Never inferred: recorded only from what the human states. Default: absent, and Phase 1 asks |
| `release-train` | block | Optional. Settings for the `release-train` skill (keys below). Default: absent, and the skill asks once for each setting it needs |
| `created` | ISO date | When this file was first created |
| `last-updated` | ISO date | When this file was last modified |

The four optional review fields may be left out; `pr-review` then uses the defaults. Never drop them when rewriting the file.

### `repositories` block keys

One entry per repository, keyed by its name:

| Key | Description | Default |
|-----|-------------|---------|
| `owns` | What the repository owns (services, pages, jobs, schemas) | none, ask |
| `flags` | Where its feature flags live and who turns them on | none |
| `config` | Where its per-environment configuration and secrets live | none |
| `migrations` | How its schema migrations and backfills run, and who runs them | none |
| `deploys-after` | Repositories that must deploy before it when a change spans both | none |

### `release-train` block keys

| Key | Description | Default |
|-----|-------------|---------|
| `repos` | Release repos, each with whether it gets a release branch, tags and a back-merge | none, ask |
| `default-branch-repos` | Repos whose build always deploys the default branch | none |
| `version-source` | `sprint`, `calendar` or a version file path | none, ask |
| `branch-pattern` / `tag-pattern` | For example `release/<version>.0` and `v<version>.<n>` | none, ask |
| `cadence` | Cut day and time, production day, skipped cycles | none, ask |
| `test-environment` / `deploy-waves` | The test environment and the ordered waves | none, ask |
| `allowed-environments` | Environments the agent may start | test environments only |
| `deploy-console` | The CI dashboard and how it is reached (API, CLI, signed-in browser) | none, ask |
| `default-deploy-scope` | The console's whole-repository option, or units per repo | none, ask |
| `flag-fallback-rule` | The team's feature-flag rule before production | none |
| `back-merge-title` | Title of the back-merge pull request, and the fallback branch | none, ask |

## Free-Form Sections

Below the frontmatter, include markdown sections for context that doesn't fit structured fields:

- **Architecture Overview** — High-level system description, major components, data flow.
- **Technology Decisions** — Key tech choices with rationale (why X over Y).
- **Team Conventions** — Branching strategy, PR review policy, naming conventions, coding standards.
- **Notes** — Anything else the team wants to persist across sessions.

## Example

```markdown
---
project-name: Order Platform
discipline: backend
stack: "Java 21, Spring Boot 3.3, PostgreSQL 16, Redis 7, Kafka 3.6"
tracker: jira
tracker-project-key: PLAT
tracker-repo: ""
execution: background
git-platform: ghe
migration-mode: false
contributing-guide: docs/CONTRIBUTING.md
protected-branches: "release/*, hotfix/*"
review-rules: .memory/review-rules.md
review-records: .memory/reviews/
review-stamp: comments
ui-evidence-posting: ask
repositories:
  backend:
    owns: "orders API, inventory API, database schema"
    flags: "flag service, product owner turns them on"
    migrations: "run by the pipeline before the app deploys"
  frontend:
    owns: "customer web app"
    deploys-after: [backend]
release-train:
  repos: ["example-org/backend", "example-org/frontend"]
  default-branch-repos: ["example-org/infra"]
  version-source: sprint
  branch-pattern: "release/<version>.0"
  tag-pattern: "v<version>.<n>"
  test-environment: qa
  allowed-environments: [qa]
created: 2025-11-10
last-updated: 2026-03-18
---

## Architecture Overview

Hexagonal architecture with domain-driven modules. Three bounded contexts:
Orders, Inventory, and Notifications. Async communication via Kafka between
contexts; synchronous REST APIs for external consumers.

## Technology Decisions

- **Spring Boot 3.3** over Quarkus — team expertise and existing library ecosystem.
- **PostgreSQL 16** — JSONB columns for flexible order metadata; row-level security for multi-tenancy.
- **Redis 7** — Session cache and rate-limiting. Cluster mode in production.

## Team Conventions

- Branch naming: `feat/PLAT-123-short-description`, `fix/PLAT-456-brief`
- PRs require 1 approval + passing CI before merge.
- Squash-merge to `main`; release branches for hotfixes.
- Commit messages follow Conventional Commits via commitlint.

## Notes

- Legacy v1 API still active; deprecation scheduled for Q3 2026.
- Shared internal library `platform-commons` is at v4.2.1 — do not upgrade until auth module is migrated.
```
