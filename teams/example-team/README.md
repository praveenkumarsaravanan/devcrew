# Example Team Package (Tier 2)

A minimal, generic team package. Copy this directory to `teams/<team-name>/`
(or to its own repository) and replace the contents with your team's standards.

## What it contains

| File | Purpose |
|------|---------|
| `apm.yml` | Package manifest. Depends on DevCrew (Tier 1), so consumers get both from one dependency. |
| `apm-policy.yml` | `override_scope` — which Tier 1 primitives this package may override. A review convention; APM does not enforce it. |
| `.apm/instructions/coding-standards.instructions.md` | One override. Same name as DevCrew's instruction, so it takes that instruction's place. |

## Consume it

In the project's `apm.yml`, point at the subdirectory with `path:`:

```yaml
dependencies:
  apm:
    - git: "https://<git-host>/<org>/devcrew.git"
      ref: "<devcrew-version>"
      path: teams/example-team
```

Then run `apm install`. APM installs this package and, through its own
dependency, DevCrew.

## How the override resolves

When two packages ship a file that deploys to the same location, APM keeps the
one from the package that is shallower in the dependency tree or, at the same
depth, declared first. The project depends on this package and this package
depends on DevCrew, so this package is shallower and its `coding-standards`
instruction wins. A project's own `.apm/` content wins over both. `apm install`
prints a notice naming the file it kept.

APM 1.0.0 applies this rule on every install. APM 0.18 applies it on the first
install, but a re-install can flip the winner between two dependencies; if that
happens, delete the deployed file and run `apm install` again, or put the
override in the project's own `.apm/`, which always wins.

If a project lists DevCrew and a team package side by side, list the team
package **first**.

Verify after installing: the deployed `coding-standards` file (for example
`.cursor/rules/coding-standards.mdc` or
`.github/instructions/coding-standards.instructions.md`) should carry the
"Example Team" heading.
