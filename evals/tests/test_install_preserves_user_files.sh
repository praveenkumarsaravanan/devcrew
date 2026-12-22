#!/usr/bin/env bash
# Install test: a DevCrew install never removes or rewrites a skill, agent,
# command or rule that DevCrew did not install.
#
# Runs against a copy of this checkout in a throwaway HOME, so nothing on the
# machine is touched. Needs `apm` on PATH (run it once per APM release you
# support, e.g. PATH=/path/to/apm-1.0.0:$PATH bash <this file>).
#
#   Part 1 — global:  seed user files in every target folder of a clean HOME,
#                     run scripts/install-global.sh twice, check every seeded
#                     file is byte-identical and DevCrew's files are present.
#   Part 2 — project: the same for a project that depends on DevCrew
#                     (`apm install` + scripts/post-install.sh, twice).
#
# Both parts also start with a Codex hooks.json of the user's own: it must keep
# its entries, gain DevCrew's handler once, be backed up once, and be
# byte-identical after the second run.
#
# Exit 0 when every check passes, 1 otherwise.
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
command -v apm >/dev/null || { echo "apm not found on PATH"; exit 1; }

WORK="$(mktemp -d)"
# KEEP_WORK=1 keeps the throwaway directory (install logs included) for a look.
if [[ "${KEEP_WORK:-}" == "1" ]]; then echo "Work dir: $WORK"; else trap 'rm -rf "$WORK"' EXIT; fi

passed=0
failed=0
pass() { passed=$((passed + 1)); }
fail() { failed=$((failed + 1)); printf '  FAIL  %s\n' "$1"; }

# seed <file>: create a user-owned file with unique content.
seed() {
  mkdir -p "$(dirname "$1")"
  printf 'user-owned file, not installed by DevCrew: %s\n' "$1" > "$1"
}

# seed_tracked <file>: seed it and remember its checksum.
SEEDED=()
snapshot() { cksum < "$1"; }

seed_tracked() {
  seed "$1"
  SEEDED+=("$1|$(snapshot "$1")")
}

check_seeded() {
  local stage="$1" entry file sum
  for entry in "${SEEDED[@]}"; do
    file="${entry%%|*}"
    sum="${entry#*|}"
    if [[ ! -f "$file" ]]; then
      fail "$stage: removed ${file#"$WORK"/}"
    elif [[ "$(snapshot "$file")" != "$sum" ]]; then
      fail "$stage: rewrote ${file#"$WORK"/}"
    else
      pass
    fi
  done
}

check_present() {
  local stage="$1" file
  shift
  for file in "$@"; do
    if [[ -e "$file" ]]; then pass; else fail "$stage: DevCrew did not install ${file#"$WORK"/}"; fi
  done
}

# A user's own Codex hooks.json: one handler beside where DevCrew adds its own
# (PreToolUse) and one under an event DevCrew does not use.
seed_codex_hooks() {
  mkdir -p "$(dirname "$1")"
  cat > "$1" <<'JSON'
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": "hooks/my-own-check.sh", "timeout": 5 }]
      }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "hooks/my-own-stop.sh" }] }
    ]
  },
  "myOwnSetting": true
}
JSON
  cp "$1" "$1.seed"
}

# check_codex_hooks <stage> <hooks.json>: valid JSON, the user's entries intact,
# DevCrew's handler present exactly once, and the one-time backup equal to the
# file as the user had it.
check_codex_hooks() {
  local stage="$1" file="$2" verdict
  verdict=$(python3 - "$file" "$file.seed" <<'PY' 2>&1
import json, sys
try:
    data = json.load(open(sys.argv[1]))
except Exception as error:
    print(f"not valid JSON ({error})"); sys.exit(0)
seed = json.load(open(sys.argv[2]))
problems = []
if data.get("myOwnSetting") is not True:
    problems.append("top-level user key lost")
if data.get("hooks", {}).get("Stop") != seed["hooks"]["Stop"]:
    problems.append("user Stop hook changed or lost")
pre = data.get("hooks", {}).get("PreToolUse", [])
if seed["hooks"]["PreToolUse"][0] not in pre:
    problems.append("user PreToolUse group changed or lost")
ours = [h for g in pre for h in g.get("hooks", []) if h.get("command") == "hooks/security-pre-tool.sh"]
if len(ours) != 1:
    problems.append(f"expected 1 DevCrew handler, found {len(ours)}")
print("; ".join(problems))
PY
  )
  if [[ -z "$verdict" ]]; then pass; else fail "$stage: ${file#"$WORK"/}: $verdict"; fi
  if cmp -s "$file.devcrew-backup" "$file.seed"; then pass; else fail "$stage: ${file#"$WORK"/}.devcrew-backup is not the user's original file"; fi
}

# check_unchanged <stage> <file> <copy taken after the previous run>
check_unchanged() {
  if cmp -s "$2" "$3"; then pass; else fail "$1: ${2#"$WORK"/} is not byte-identical after a rerun"; fi
}

run_logged() {
  local log="$1"
  shift
  if "$@" > "$log" 2>&1 < /dev/null; then
    pass
  else
    fail "command failed: $* (last lines below)"
    tail -15 "$log" | sed 's/^/        /'
  fi
}

# A copy of the checkout, so compile/install output never lands in the repo.
copy_checkout() {
  mkdir -p "$1"
  (cd "$REPO_ROOT" && git ls-files -co --exclude-standard -z | rsync -a --from0 --files-from=- . "$1/")
}

echo "APM under test: $(apm --version 2>&1 | head -1)"

# ── Part 1: global install ───────────────────────────────────────────────────

echo "Part 1 — global install (scripts/install-global.sh, twice)"
export HOME="$WORK/home-global"
mkdir -p "$HOME"
copy_checkout "$WORK/devcrew"

SEEDED=()
# One unrelated skill and agent in every target, plus a command and a rule
# where the target has them.
seed_tracked "$HOME/.agents/skills/my-skill/SKILL.md"
seed_tracked "$HOME/.claude/skills/my-skill/SKILL.md"
seed_tracked "$HOME/.claude/agents/my-agent.md"
seed_tracked "$HOME/.claude/commands/my-command.md"
seed_tracked "$HOME/.claude/rules/my-rule.md"
seed_tracked "$HOME/.cursor/skills/my-skill/SKILL.md"
seed_tracked "$HOME/.cursor/agents/my-agent.md"
seed_tracked "$HOME/.cursor/commands/my-command.md"
seed_tracked "$HOME/.cursor/rules/my-rule.mdc"
seed_tracked "$HOME/.codex/skills/my-skill/SKILL.md"
seed_tracked "$HOME/.codex/agents/my-agent.toml"
seed_tracked "$HOME/.copilot/skills/my-skill/SKILL.md"
seed_tracked "$HOME/.copilot/agents/my-agent.agent.md"
seed_tracked "$HOME/.copilot/prompts/my-command.prompt.md"
seed_tracked "$HOME/.copilot/instructions/my-rule.instructions.md"
# The user's own commands that share a name with a DevCrew prompt the
# post-install step de-duplicates. They are the user's, so they must stay.
seed_tracked "$HOME/.cursor/commands/triage.md"
seed_tracked "$HOME/.claude/commands/triage.md"

DEVCREW_GLOBAL=(
  "$HOME/.agents/skills/pr-review/SKILL.md"
  "$HOME/.claude/skills/pr-review/SKILL.md"
  "$HOME/.claude/agents/pr-reviewer.md"
  "$HOME/.cursor/agents/pr-reviewer.md"
  "$HOME/.codex/agents/pr-reviewer.toml"
  "$HOME/.copilot/agents/pr-reviewer.agent.md"
  "$HOME/.codex/hooks/security-pre-tool.sh"
)

seed_codex_hooks "$HOME/.codex/hooks.json"

for run in first second; do
  run_logged "$WORK/global-$run.log" bash "$WORK/devcrew/scripts/install-global.sh"
  check_seeded "global, $run run"
  check_present "global, $run run" "${DEVCREW_GLOBAL[@]}"
  check_codex_hooks "global, $run run" "$HOME/.codex/hooks.json"
  if [[ "$run" == first ]]; then
    cp "$HOME/.codex/hooks.json" "$WORK/global-codex-hooks.after-first"
  else
    check_unchanged "global, second run" "$HOME/.codex/hooks.json" "$WORK/global-codex-hooks.after-first"
  fi
done

# ── Part 2: per-project install ──────────────────────────────────────────────

echo "Part 2 — project install (apm install + post-install.sh, twice)"
export HOME="$WORK/home-project"
mkdir -p "$HOME"
PROJECT="$WORK/project"
mkdir -p "$PROJECT"
cat > "$PROJECT/apm.yml" <<EOF
name: consumer
version: "1.0.0"
targets: [copilot, cursor, claude, codex]
dependencies:
  apm:
    - path: $WORK/devcrew
EOF

SEEDED=()
seed_tracked "$PROJECT/.agents/skills/my-skill/SKILL.md"
seed_tracked "$PROJECT/.claude/skills/my-skill/SKILL.md"
seed_tracked "$PROJECT/.claude/agents/my-agent.md"
seed_tracked "$PROJECT/.claude/commands/my-command.md"
seed_tracked "$PROJECT/.claude/rules/my-rule.md"
seed_tracked "$PROJECT/.cursor/agents/my-agent.md"
seed_tracked "$PROJECT/.cursor/commands/my-command.md"
seed_tracked "$PROJECT/.cursor/rules/my-rule.mdc"
seed_tracked "$PROJECT/.codex/agents/my-agent.toml"
seed_tracked "$PROJECT/.github/agents/my-agent.agent.md"
seed_tracked "$PROJECT/.github/prompts/my-command.prompt.md"
seed_tracked "$PROJECT/.github/instructions/my-rule.instructions.md"
seed_tracked "$PROJECT/.cursor/commands/triage.md"
seed_tracked "$PROJECT/.claude/commands/triage.md"

seed_codex_hooks "$PROJECT/.codex/hooks.json"

DEVCREW_PROJECT=(
  "$PROJECT/.agents/skills/pr-review/SKILL.md"
  "$PROJECT/.claude/skills/pr-review/SKILL.md"
  "$PROJECT/.claude/agents/pr-reviewer.md"
  "$PROJECT/.cursor/agents/pr-reviewer.md"
  "$PROJECT/.codex/agents/pr-reviewer.toml"
  "$PROJECT/.github/agents/pr-reviewer.agent.md"
)

for run in first second; do
  run_logged "$WORK/project-$run.log" bash -c 'cd "$1" && apm install' _ "$PROJECT"
  post_install="$(find "$PROJECT/apm_modules" -path '*/scripts/post-install.sh' -not -path '*/packages/*' | head -1)"
  if [[ -n "$post_install" ]]; then
    run_logged "$WORK/project-post-$run.log" bash "$post_install"
  else
    fail "project, $run run: scripts/post-install.sh not found under apm_modules/"
  fi
  check_seeded "project, $run run"
  check_present "project, $run run" "${DEVCREW_PROJECT[@]}"
  check_codex_hooks "project, $run run" "$PROJECT/.codex/hooks.json"
  if [[ "$run" == first ]]; then
    cp "$PROJECT/.codex/hooks.json" "$WORK/project-codex-hooks.after-first"
  else
    check_unchanged "project, second run" "$PROJECT/.codex/hooks.json" "$WORK/project-codex-hooks.after-first"
  fi
done

echo ""
echo "$passed check(s) passed, $failed failed."
[[ $failed -eq 0 ]]
