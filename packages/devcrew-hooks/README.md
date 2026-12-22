# devcrew-hooks

DevCrew's edit guards, as one APM hook file (`.apm/hooks/edit-guards.json`):

| Hook | Event | What it does |
|------|-------|--------------|
| `security-guard` | `PreToolUse` on `Edit`, `Write`, `NotebookEdit` | Blocks a write that contains secrets, API keys, tokens, or credentials |
| `lint-check` | `PostToolUse` on the same tools | Checks an edited `.ts`, `.js`, `.py`, `.go`, or `.java` file against the coding standards |
| `apm-eval-reminder` | `PostToolUse` on the same tools | After an edit under `.apm/`, reminds you to validate and run the matching eval |

All three are prompt hooks: the harness asks a model the question and acts on
its `{"ok": ...}` verdict.

## Why it is a separate package

APM 1.0 refuses to give one package's hooks to both the `cursor` and `claude`
targets. Cursor already imports Claude Code hooks from `.claude/settings.json`,
so a copy in `.cursor/hooks.json` would run twice
([microsoft/apm#7310](https://github.com/microsoft/apm/issues/7310)). APM
limits hooks per package, not per file, so the hooks live here with
`targets: [claude, copilot]` and the DevCrew package itself ships none.

| Harness | How it gets the guards |
|---------|------------------------|
| Claude Code | `.claude/settings.json` (this package) |
| Cursor | Its Claude hooks import reads the same `.claude/settings.json`; turn the import on in Cursor's settings and install the `claude` target |
| GitHub Copilot | `.github/hooks/` or `~/.copilot/hooks/` (this package); the `NotebookEdit` group has no Copilot tool and is skipped |
| Codex | Not from this package. Codex takes command hooks only; `scripts/setup-codex-hooks.sh` deploys the secret-write guard |

## How it is installed

- **Global install** — `apm run install-global` in the DevCrew repo installs it
  to user scope for the `claude` and `copilot` targets.
- **DevCrew checkout** — the root `apm.yml` lists it under `devDependencies`,
  so `apm install` deploys it for contributors.
- **A project that depends on DevCrew** does not get it. APM 1.0 refuses a
  manifest that declares both a repository and a package inside it, and a
  package that depends on its own subfolder fails every repeat install with a
  content-hash mismatch. Use the global install for the guards.

## Changing a hook

Edit `.apm/hooks/edit-guards.json`, then:

```sh
bash .apm/skills/apm-authoring/scripts/validate.sh --hooks
apm install
```

See Part 5 of the `apm-authoring` skill for the format.
