#!/usr/bin/env bash
# Install the local DevCrew package globally: compile, deploy all IDE targets, post-install.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
# Same targets as apm.yml. Override with DEVCREW_TARGETS (comma-separated),
# e.g. DEVCREW_TARGETS=cursor,claude to skip tools you do not use.
TARGETS="${DEVCREW_TARGETS:-copilot,cursor,claude,codex}"

info()  { printf "\033[1;34m▸ %s\033[0m\n" "$1"; }
ok()    { printf "\033[1;32m✓ %s\033[0m\n" "$1"; }
warn()  { printf "\033[1;33m⚠ %s\033[0m\n" "$1"; }
fail()  { printf "\033[1;31m✗ %s\033[0m\n" "$1"; exit 1; }

# APM overwrites a file it did not deploy only with --force. Leave it off so a
# skill, agent, command or rule of yours that shares a name with a DevCrew one
# is never replaced: APM 0.18 skips it and reports it, APM 1.0 stops and names
# it for a same-named skill. DEVCREW_FORCE=1 opts in to overwriting them.
FORCE_ARGS=()
if [[ "${DEVCREW_FORCE:-}" == "1" ]]; then
  FORCE_ARGS=(--force)
  warn "DEVCREW_FORCE=1 — files that share a name with a DevCrew file will be overwritten."
fi

if ! command -v apm &>/dev/null; then
  fail "APM not found. Install with: brew tap microsoft/apm && brew install apm"
fi

cd "$PROJECT_ROOT"

info "Compiling instructions for all apm.yml targets..."
apm compile

info "Deploying full local package (project scope, targets: $TARGETS)..."
apm install --target "$TARGETS" ${FORCE_ARGS[@]+"${FORCE_ARGS[@]}"}

info "Deploying to global user scope (targets: $TARGETS)..."
# Name this checkout as the package: with no package argument `apm install -g`
# only reinstalls what ~/.apm/apm.yml already lists, and fails on a machine
# that has never had a global install ("No ~/.apm/apm.yml found").
if ! apm install -g "$PROJECT_ROOT" --target "$TARGETS" ${FORCE_ARGS[@]+"${FORCE_ARGS[@]}"}; then
  echo ""
  warn "APM refused the global install; it left your home folder as it was."
  echo "  If it names files that conflict with a DevCrew file:"
  echo "    - yours:  rename them, then run this again;"
  echo "    - from an earlier DevCrew install:  remove that install first"
  echo "        apm uninstall -g praveenkumarsaravanan/devcrew"
  echo "      (with the APM release that installed it), or overwrite them with"
  echo "        DEVCREW_FORCE=1 apm run install-global"
  exit 1
fi

# The edit-guard hooks are their own package (packages/devcrew-hooks), limited
# to the harnesses that take Claude-format hooks. APM 1.0 deploys it as a
# dependency of the line above; APM 0.18 resolves it but does not deploy a
# nested local package at user scope, so install it by name. Passing the
# narrowed targets keeps 0.18 (which ignores the package's own `targets:`)
# from copying Claude-format hooks into ~/.cursor/ and ~/.codex/.
HOOK_TARGETS=""
for hook_target in claude copilot; do
  if [[ ",$TARGETS," == *",$hook_target,"* ]]; then
    HOOK_TARGETS="${HOOK_TARGETS:+$HOOK_TARGETS,}$hook_target"
  fi
done
if [[ -n "$HOOK_TARGETS" ]]; then
  info "Deploying edit-guard hooks to global user scope (targets: $HOOK_TARGETS)..."
  apm install -g "$PROJECT_ROOT/packages/devcrew-hooks" --target "$HOOK_TARGETS" ${FORCE_ARGS[@]+"${FORCE_ARGS[@]}"}
fi

info "Deploying global Cursor prompts and Codex hooks..."
bash "$SCRIPT_DIR/post-install.sh" --global

# Project scope runs second: it drops this checkout's commands that the global
# install now provides, so the palette does not list them twice.
info "De-duplicating this checkout's commands and deploying its Codex hooks..."
bash "$SCRIPT_DIR/post-install.sh"

info "Verifying global deployment..."
checks=0
failures=0

check() {
  local label="$1"
  shift
  if "$@" &>/dev/null; then
    ok "$label"
    checks=$((checks + 1))
  else
    warn "Missing: $label"
    failures=$((failures + 1))
  fi
}

has_target() { [[ ",$TARGETS," == *",$1,"* ]]; }

if has_target cursor; then
  check "Cursor commands" test -d "$HOME/.cursor/commands"
  check "Cursor agents (pr-reviewer)" test -f "$HOME/.cursor/agents/pr-reviewer.md"
fi
if has_target claude; then
  check "Claude agents (pr-reviewer)" test -f "$HOME/.claude/agents/pr-reviewer.md"
  check "Claude skills (pr-review)" test -f "$HOME/.claude/skills/pr-review/SKILL.md"
  check "Claude edit-guard hooks" grep -q "security-guard" "$HOME/.claude/settings.json"
fi
if has_target copilot; then
  check "Copilot agents" test -d "$HOME/.copilot/agents"
fi
if has_target codex; then
  check "Codex agents (pr-reviewer)" test -f "$HOME/.codex/agents/pr-reviewer.toml"
fi
# post-install.sh --global always deploys the Codex secret guard.
check "Codex hooks" grep -q "hooks/security-pre-tool.sh" "$HOME/.codex/hooks.json"
check "Codex hook script" test -x "$HOME/.codex/hooks/security-pre-tool.sh"
check "Shared skills (pr-review)" test -f "$HOME/.agents/skills/pr-review/SKILL.md"
check "Shared skills (triage)" test -f "$HOME/.agents/skills/triage/SKILL.md"
check "Triage skill (no command dup)" test ! -f "$HOME/.cursor/commands/triage.md"
check "Release-evidence skill (no command dup)" test ! -f "$HOME/.cursor/commands/release-evidence.md"

info "Running duplicate command audit..."
bash "$SCRIPT_DIR/verify-commands.sh" || failures=$((failures + 1))

echo ""
if [[ $failures -eq 0 ]]; then
  ok "Global DevCrew install complete — all checks passed."
else
  warn "Global install finished with $failures check(s) failed ($checks passed)."
fi

echo ""
echo "  Skills/agents:  ~/.agents/skills/, ~/.cursor/agents/, ~/.claude/, ~/.copilot/"
echo "  Commands:       ~/.cursor/commands/"
echo "  Edit guards:    ~/.claude/settings.json (Claude Code; Cursor reads it through its Claude hooks import)"
echo "  Codex hooks:    ~/.codex/hooks.json"
echo ""
echo "  Triage workspace:  apm run triage-setup [dir]  (per-project, not global)"
echo "  Refresh global:    apm run install-global"
echo "  After release:     apm install -g --https github.com/praveenkumarsaravanan/devcrew --update"
