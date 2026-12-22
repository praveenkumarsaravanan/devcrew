# Team Package Guide

## What Belongs at Each Tier

| Primitive | Tier 1 — Root DevCrew | Tier 2 — Team Package | Tier 3 — Project |
|-----------|----------------------|----------------------|------------------|
| **Agents** | Universal roles (senior-dev, qa-lead) | Domain-tuned overrides (e.g., fintech-senior-dev) | Project-specific agent tweaks |
| **Skills** | Cross-cutting skills (apm-authoring, testing) | Team domain skills (e.g., payment-gateway-integration) | One-off project skills |
| **Instructions** | Org-wide standards (coding-standards, security-baseline) | Team conventions (e.g., stricter linting, domain naming rules) | Project-local overrides |
| **Prompts** | General workflows (/new-project, /design-review) | Team workflows (/deploy-payments, /rotate-keys) | Project shortcuts |
| **Spec templates** | Universal spec format | Domain-specific sections (compliance, SLA) | Project-specific fields |
| **Memory** | Org-wide decisions and ADRs | Team-scoped decisions and context | Project history |
| **Hooks** | Standard lifecycle hooks | Team CI/CD hooks, domain validations | Project-specific automations |

**Rule of thumb:** If more than one team would benefit, it belongs in Tier 1. If only your team uses it, Tier 2. If only one repo uses it, Tier 3.

## Override Mechanics

Precedence is Tier 3 > Tier 2 > Tier 1. A file at the same relative path in a higher-priority tier replaces the lower-tier version entirely.

How APM decides, when two packages ship a file that deploys to the same location:

1. The project's own `.apm/` content always wins over any dependency.
2. Between dependencies, the package that is **shallower** in the dependency tree wins; at the same depth, the one **declared first** in `apm.yml` wins. `apm install` prints a notice naming the file it kept and the one it skipped.

So a team override takes effect when the team package depends on DevCrew and the project depends on the team package (team is shallower), or when the project lists the team package **before** DevCrew. Listing DevCrew first makes DevCrew's file win.

Tested on APM 0.18.0 and 1.0.0. APM 1.0.0 applies this rule on every install, but currently refuses to install DevCrew for the `cursor` and `claude` targets because of DevCrew's hook file (migrating it is a follow-up). APM 0.18.0 honours the rule only on a clean first install: a second `apm install` hands the file back to DevCrew. On APM 0.18, keep overrides in the project's own `.apm/`, which always wins.

A working example ships in [`teams/example-team/`](https://github.com/praveenkumarsaravanan/devcrew/tree/trunk/teams/example-team) in the DevCrew repository.

### Example 1: Override a DevCrew instruction

DevCrew defines `.apm/instructions/coding-standards.instructions.md`. To override it for your team, create the same path in your team package:

```
teams/payments-team/.apm/instructions/coding-standards.instructions.md
```

The team version completely replaces the DevCrew version for any project that depends on this team package.

### Example 2: Add a new team skill

New primitives don't override anything — they extend the available set:

```
teams/payments-team/.apm/skills/pci-compliance/SKILL.md
```

Projects inheriting from this team package gain the `pci-compliance` skill without affecting DevCrew.

### Example 3: Override an agent definition

DevCrew defines `.apm/agents/senior-developer.agent.md`. The team can specialize it:

```
teams/payments-team/.apm/agents/senior-developer.agent.md
```

Projects depending on `payments-team` get the team's version of the senior-developer agent.

## Consumption Patterns

### Monorepo (team folder lives inside DevCrew)

In the consuming project's `apm.yml`:

```yaml
name: my-payments-service
version: "1.0.0"
dependencies:
  apm:
    - git: "https://github.com/praveenkumarsaravanan/devcrew.git"
      ref: "v1.2.0"
      path: teams/payments-team
```

The `path` field tells APM to resolve the team package from a subdirectory of the DevCrew repo. (APM has no `directory` field — APM 1.0.0 rejects it and older releases silently ignore it and install the repo root.) The dependency installs only the team package; the team package's own `apm.yml` depends on DevCrew, which is how the project receives Tier 1 as well.

### Separate repo

```yaml
name: my-payments-service
version: "1.0.0"
dependencies:
  apm:
    - git: "https://<git-host>/<org>/payments-team-standards.git"
      ref: "v2.0.0"
```

The team package depends on DevCrew, so this single entry brings in both tiers and the team's overrides win. If you also list DevCrew explicitly (for example to pin its version in the project), put the team package **first** — between two direct dependencies, the one declared first wins a collision.

## Extracting from Monorepo to Separate Repo

When a team outgrows the monorepo approach (needs independent versioning, access control, or CI):

1. **Create a new repo** — e.g., `payments-team-standards`.
2. **Move contents** — Copy `teams/payments-team/` from DevCrew to the new repo root. The `.apm/`, `apm.yml`, `apm-policy.yml`, and `README.md` should sit at the repo root.
3. **Add DevCrew dependency** — Update the new repo's `apm.yml`:
   ```yaml
   dependencies:
     apm:
       - git: "https://github.com/praveenkumarsaravanan/devcrew.git"
         ref: "v1.2.0"
   ```
4. **Update consuming projects** — Replace the `directory`-based dependency with the new repo URL.
5. **Remove from DevCrew** — Delete `teams/payments-team/` from the monorepo and commit.
6. **Tag initial release** — Tag the new repo as `v1.0.0` so consumers can pin to it.

## Governance Policy

The `apm-policy.yml` file declares the team package's governance boundaries:

```yaml
override_scope:
  # Primitives this team package is allowed to override from Tier 1
  allow:
    - instructions/coding-standards.instructions.md
    - agents/senior-developer.agent.md
  # Primitives that must never be overridden
  deny:
    - instructions/security-baseline.instructions.md

required_instructions:
  # Instructions that projects consuming this package must not remove
  - instructions/coding-standards.instructions.md

contact:
  team: payments-team
  channel: "<team-chat-channel>"
  owner: payments-tech-lead
```

These keys are a DevCrew review convention; APM does not read or enforce them.

- **`override_scope`** — Declares which Tier 1 primitives the team may override. Helps catch accidental overrides during review.
- **`required_instructions`** — Instructions that consuming projects must keep active. Prevents teams from silently dropping standards.
- **`contact`** — Team ownership info for governance and escalation.
