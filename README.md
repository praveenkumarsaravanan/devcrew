# DevCrew

AI engineering team simulation -- specialized agents, skills, rules, hooks, and workflows for Cursor, GitHub Copilot, Claude Code, and Codex CLI, distributed via [Microsoft APM](https://microsoft.github.io/apm/).

---

## About the Project

DevCrew defines all engineering primitives -- skills, agents, instructions, prompts, hooks, and MCP servers -- in a single `.apm/` directory. APM compiles and deploys the correct format for each target IDE so teams get consistent tooling regardless of their editor. Supported targets include Cursor, GitHub Copilot, Claude Code, and Codex CLI.

Codex receives skills, agents, hooks, MCP, and compiled instructions (`AGENTS.md`). Workflow prompts (`/engineering-flow`, etc.) are not supported by the Codex target — use skills or invoke agents directly instead.

### What's Included

**35 skills**, **20 agents**, **27 prompts**, **10 instructions**, hooks, MCP servers, spec templates, and eval scenarios — compiled from `.apm/` for Cursor, Copilot, Claude, and Codex.

**Authoritative catalog:** [docs/devcrew-index.md](docs/devcrew-index.md)

**Topic guides:** [Engineering Flow](docs/engineering-flow.md) · [Triage](docs/triage.md) · [PR review](docs/pr-review.md) · [FHIR / HL7](docs/fhir-health-interop.md) · [Data platform](docs/data-platform-workflow.md) · [Node + AWS](docs/typescript-node-aws-workflow.md)

Do not duplicate the full primitive list in other files — see [documentation layering](docs/documentation-layering.md).

Flagship entry points: `/engineering-flow` (build/fix/change), `/quickstart` (orientation), `pr-review`, `code-review`, `triage`, `fhir-health-interop`.

### IDE Compatibility


| Component    | Cursor | GitHub Copilot | Claude Code | Codex CLI |
| ------------ | ------ | -------------- | ----------- | --------- |
| Skills       | Yes    | Yes            | Yes         | Yes       |
| Agents       | Yes    | Yes            | Yes         | Yes       |
| Instructions | Yes    | Yes            | Yes         | Yes¹      |
| Prompts      | Yes    | Yes            | Yes         | No        |
| Hooks        | Yes    | N/A            | Yes         | Yes       |
| MCP          | Yes    | Yes            | Yes         | Yes       |

¹ Codex folds instructions into root `AGENTS.md` at compile time (no per-file rules).


### Project Structure

```
.apm/                              # Source of truth for all primitives
  skills/                          # SKILL.md files (+ scripts/, references/)
  agents/                          # .agent.md definitions
  instructions/                    # .instructions.md files
  prompts/                         # .prompt.md templates
packages/devcrew-hooks/            # Edit-guard hooks (their own APM package)
.mcp.json                          # MCP server definitions
apm.yml                            # Package manifest (name, version, targets)
apm-policy.yml                     # Governance policy
scripts/                           # Repo-level scripts (setup, etc.)
```

---

## Quick Start

### Prerequisites

- **APM CLI** 1.0.x -- `brew tap microsoft/apm && brew install apm` (see [Supported APM versions](#supported-apm-versions))
- **gh CLI** (v2.40.0+) -- `brew install gh`

### Install Globally

From a clone of this repo:

```sh
git clone https://github.com/praveenkumarsaravanan/devcrew.git
cd devcrew
apm run setup            # checks gh, SSH, GitHub login and APM; skip if you have them
apm run install-global
```

Every project on your machine gets the agents, skills, and instructions automatically. `install-global` compiles, deploys every target in `apm.yml` (**copilot**, **cursor**, **claude**, and **codex**; narrow it with `DEVCREW_TARGETS=cursor,claude`), installs the [edit-guard hooks](packages/devcrew-hooks/README.md), runs post-install (Cursor and Claude command clean-up, Codex secret guard), and ends with a check of what it deployed. It works on a machine that has never had a global install and is safe to run again to update.

It installs, among others, `~/.claude/skills/`, `~/.agents/skills/` (read by Cursor, Codex, and Copilot), and agents under `~/.claude/agents/`, `~/.cursor/agents/`, `~/.codex/agents/`, and `~/.copilot/agents/`.

**Your own files are left alone.** An install removes or rewrites only what DevCrew installed before: APM tracks the files it deployed in `~/.apm/apm.lock.yaml`, and the post-install script touches a command only if APM recorded it or the script copied it (listed in `.devcrew-installed` beside it). A skill, agent, command, or rule of yours stays, including one that shares a name with a DevCrew file. An existing Codex `hooks.json` is merged into, not replaced: DevCrew adds or updates only its own secret-guard entry, and saves the previous file once as `hooks.json.devcrew-backup`. In that case APM 0.18 skips DevCrew's copy and says so; APM 1.0 stops and names a same-named skill so you can rename it. `DEVCREW_FORCE=1 apm run install-global` overwrites same-named files instead.

**Upgrading an earlier global install.** If you installed DevCrew globally from GitHub before (`apm install -g --https github.com/...`), remove that install first so the two do not compete for the same files: `apm uninstall -g praveenkumarsaravanan/devcrew`, then `apm run install-global`. Run the uninstall with the APM release that did the install: APM 1.0.0 does not fully uninstall what 0.18 deployed. APM removes only the files it recorded for that package.

Without a clone:

```sh
apm install -g --https github.com/praveenkumarsaravanan/devcrew --target copilot,cursor,claude,codex
```

Name the targets you use: on a machine where APM finds no harness folder yet it deploys to Copilot only. This deploys the skills, agents, instructions, and commands, but not the edit-guard hooks, the Codex secret guard, or the command clean-up; those come from `install-global`.

See the full catalog: [docs/devcrew-index.md](docs/devcrew-index.md)

### Run Engineering Flow

Use DevCrew Engineering Flow for day-to-day build, fix, and change requests:

```text
/engineering-flow Add validation to the booking form
```

Use council planning only when you want options and trade-offs before implementation:

```text
/convene-council Compare approaches for retry handling in the worker
```

### FHIR / HL7 development

See **[FHIR / HL7 guide](docs/fhir-health-interop.md)**. **Rule of thumb:** build → `fhir-health-interop` skill; audit → `/fhir-review`.

### Production issue triage

See **[Triage guide](docs/triage.md)**. **Rule of thumb:** production hypothesis → `triage`; active incident → `/incident-response`; dev/staging → `debugging`.

### Install Per-Project

Add to your project's `apm.yml`:

```yaml
name: my-service
version: "1.0.0"
targets: [copilot, cursor, claude, codex]   # the harnesses your team uses
dependencies:
  apm:
    - git: "https://github.com/praveenkumarsaravanan/devcrew.git"
      ref: trunk
```

Then run:

```sh
apm install
```

`apm install` deploys the skills, agents, instructions, and prompts for the targets in your `apm.yml` — including the Cursor commands (`.cursor/commands/`). It can be run again at any time. The edit-guard hooks are not part of the dependency: APM 1.0 cannot install a package from inside another package's repository, so they come from the [global install](#install-globally) (see [`packages/devcrew-hooks`](packages/devcrew-hooks/README.md)).

**What a dependency cannot give you.** APM does not expose a dependency's `scripts:` to the consuming project (`apm run init-context` only works inside the DevCrew repo), and it does not run a dependency's scripts during install. Two manual steps cover the difference — both run from your project root:

```sh
# 1. Create .project-context.md and .memory.md (one step; --yes skips the prompts,
#    and options such as --tracker jira --git-platform gitlab set values; see --help)
bash .agents/skills/memory-management/scripts/bootstrap.sh

# 2. Optional: remove Cursor commands that duplicate a skill, and install Codex-native hooks
bash apm_modules/<org>/devcrew/scripts/post-install.sh
```

Step 2 also removes a project-level Cursor command when a command of the same name already exists in `~/.cursor/commands/` (from a global install), so the palette does not list it twice. The global copy keeps working. It only removes commands DevCrew installed (recorded in the project's `apm.lock.yaml`); a command you wrote stays, whatever its name.

Step 1 is optional if you use an AI agent: the first Engineering Flow run creates both files when they are missing. On Claude-only installs the script is under `.claude/skills/` instead of `.agents/skills/`. In step 2, `<org>` is the owner segment of the DevCrew URL in your `apm.yml`.

### Supported APM versions

| APM | Status | Notes |
|-----|--------|-------|
| **1.0.x** | Supported, recommended | Tested on 1.0.0: global and per-project installs for `cursor`, `claude`, `codex`, and `copilot`, first run and repeat run. |
| **0.18.x** | Still installs | Tested on 0.18.0, same installs. It ignores a package's own `targets:`, so in a DevCrew checkout `apm install` also copies the edit-guard hooks into `.cursor/hooks.json` in Claude's format, which Cursor does not run, and gives Copilot the hooks untranslated. Upgrade when you can. |

Releases between 0.18 and 1.0 are not tested. Cursor gets the edit guards through its import of Claude Code hooks on both versions, so install the `claude` target as well and turn that import on in Cursor's settings.

To layer team standards on top, see the example team package in [`teams/example-team/`](teams/example-team/README.md).

---

## Documentation

- [Documentation layering](docs/documentation-layering.md) — **where to add vs remove** (one fact, one place)
- [DevCrew Index](docs/devcrew-index.md) — executive summary and full primitive catalog
- [Engineering Flow](docs/engineering-flow.md) — workflow phases and routing
- [Triage](docs/triage.md) — production hypothesis vs incident response vs debugging
- [PR review](docs/pr-review.md) — `pr-review` vs `code-review` vs Engineering Flow Phase 4
- [FHIR / HL7](docs/fhir-health-interop.md) — build vs review, IG bundle setup
- [Council Model](docs/council-model.md) — planning-only council reviews
- [Tracker setup](docs/tracker-setup.md) — GitHub Issues, Jira, Linear, Azure DevOps
- [Eval Suite](evals/README.md) — behavioral regression tests

## Contributing

### Local Setup

```sh
git clone https://github.com/praveenkumarsaravanan/devcrew.git
cd devcrew
apm run setup
apm compile
apm install && apm run postinstall
```

`apm compile` only writes the compiled instructions (`AGENTS.md`, `CLAUDE.md`). `apm install` deploys the skills, agents, rules, hooks and commands for every target in `apm.yml` (`.agents/skills/`, `.cursor/`, `.claude/`, `.github/`, `.codex/`), and `apm run postinstall` adds what APM does not: the Codex hook script (`.codex/hooks/security-pre-tool.sh`), the Codex MCP servers (`.codex/config.toml`), and Cursor and Claude command de-duplication. None of that output is committed, so a fresh clone has no deployed tooling until you run these.

**Existing clones:** `.agents/` and `.codex/` used to be committed and are removed by the change that stopped tracking them. After pulling it, rerun `apm install && apm run postinstall`, or the Codex secret guard (`.codex/hooks/`) and Codex MCP config (`.codex/config.toml`) are gone from your checkout.

### Development Workflow

1. Create a feature branch: `git checkout -b feat/ISSUE-123-add-new-skill`
2. Edit files under `.apm/`
3. Validate: `bash .apm/skills/apm-authoring/scripts/validate.sh && apm compile`. After changing an install script or the hooks package, also run `bash evals/tests/test_install_preserves_user_files.sh`. Compiled output (`.agents/`, `.codex/`, `.cursor/`, `.claude/`, `.github/` except `CODEOWNERS`, `AGENTS.md`, `CLAUDE.md`) is generated and git-ignored — commit only `.apm/` sources.
4. Commit: `git commit -m "feat(skills): add terraform-plan skill"`
5. Open a PR against `trunk`

### Releasing

```sh
git checkout trunk && git pull
bash .apm/skills/git-release-tag/scripts/release.sh          # patch (default)
bash .apm/skills/git-release-tag/scripts/release.sh minor     # minor
bash .apm/skills/git-release-tag/scripts/release.sh major     # major
```

Preview with `--dry-run`. Run non-interactively with `--confirm`.

---

## License

MIT
