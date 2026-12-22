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

### APM version caveats (tested on APM 0.18.0 and 1.0.0)

Neither release gives a fully working team override today:

- **APM 0.18.0 undoes the override on the second `apm install`.** The first
  install from a clean project deploys this package's file. Running
  `apm install` again replaces it with DevCrew's. Deleting the deployed file
  does not help; only a clean install does (remove `apm.lock.yaml`,
  `apm_modules/` and the deployed target directories). On 0.18, put the
  override in the project's own `.apm/` instead, which always wins.
- **APM 1.0.0 applies the rule on every install, but refuses DevCrew v1.6.0
  and earlier for the `cursor` and `claude` targets** because of the hook file
  those releases ship (`.apm/hooks/edit-guards.json`). `copilot` and `codex`
  install. The precedence rule itself was verified on 1.0.0 against a copy of
  DevCrew without the hook file.

DevCrew releases after v1.6.0 ship no hook file in the main package (the hooks
moved to `packages/devcrew-hooks`), so they install on APM 1.0.0 for all four
targets. This package pins `ref: v1.6.0`; bump the pin to the first later
release, and APM 1.0.0+ is then the release to use for team overrides.

If a project lists DevCrew and a team package side by side, list the team
package **first**. On APM 1.0 that only works for a team package in its own
repository: APM 1.0 refuses a manifest that declares both a repository and a
package inside it, so a `teams/<team>` package in the DevCrew repository must
be the project's only DevCrew entry (it brings DevCrew in as its dependency).

Verify after installing: the deployed `coding-standards` file (for example
`.cursor/rules/coding-standards.mdc` or
`.github/instructions/coding-standards.instructions.md`) should carry the
"Example Team" heading.
