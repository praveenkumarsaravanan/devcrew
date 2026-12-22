---
name: coding-standards
description: Example team override of DevCrew coding standards — universal principles plus team-specific rules
applyTo: "**/*.{ts,tsx,js,jsx,java,sql,css,scss}"
---

# Coding Standards (Example Team)

This file overrides DevCrew's `coding-standards` instruction for projects that
depend on this team package. It has the same path under `.apm/` as the Tier 1
file, so it replaces that file entirely — keep everything the team still wants
from the original.

## Discipline Routing

| Project type | Activate skill |
|--------------|----------------|
| Java backend | `java-standards` |
| TypeScript/Node backend | `typescript-node-standards` |
| React frontend | `react-standards` |
| Fullstack | Activate the applicable backend and frontend skills |

Use `project-detection` when the discipline is unclear.

## Universal Principles

- **Readability over cleverness** — optimize for the next reader.
- **Explicit over implicit** — no magic values or hidden side effects.
- **Fail fast** — detect invalid state early and surface errors immediately.
- **Consistency within a codebase** — match the surrounding code.

## Team Rules

Replace these with your team's own rules.

- Every public function has a doc comment that states its failure modes.
- New modules include a short `README.md` describing ownership and entry points.
- Feature flags are removed within two releases of full rollout.
