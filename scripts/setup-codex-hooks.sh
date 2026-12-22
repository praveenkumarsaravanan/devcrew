#!/usr/bin/env bash
# Deploy Codex-native hooks (PascalCase events, command handlers).
# Codex requires command hooks, so the prompt hooks in packages/devcrew-hooks
# are not sent to Codex; this script deploys the secret-write guard instead.
# In the DevCrew repo itself (project scope) it also creates .codex/config.toml
# with the repo's MCP servers when that file is missing.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_HOOK="$SCRIPT_DIR/codex-hooks/security-pre-tool.sh"

is_global() {
  [[ "${APM_GLOBAL:-}" == "1" ]] || [[ "${1:-}" == "--global" ]]
}

if is_global "$@"; then
  CODEX_DIR="$HOME/.codex"
  SCOPE="user"
else
  # Project root: DEVCREW_PROJECT_ROOT, else the directory above apm_modules
  # when installed as a dependency, else this repository.
  PACKAGE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
  if [[ -n "${DEVCREW_PROJECT_ROOT:-}" ]]; then
    CODEX_DIR="$DEVCREW_PROJECT_ROOT/.codex"
  elif [[ "$PACKAGE_ROOT" == */apm_modules/* ]]; then
    CODEX_DIR="${PACKAGE_ROOT%%/apm_modules/*}/.codex"
  else
    CODEX_DIR="$PACKAGE_ROOT/.codex"
  fi
  SCOPE="project"
fi

HOOKS_JSON="$CODEX_DIR/hooks.json"
HOOKS_BIN_DIR="$CODEX_DIR/hooks"
DEPLOYED_HOOK="$HOOKS_BIN_DIR/security-pre-tool.sh"

mkdir -p "$HOOKS_BIN_DIR"
chmod +x "$SOURCE_HOOK"
cp "$SOURCE_HOOK" "$DEPLOYED_HOOK"
chmod +x "$DEPLOYED_HOOK"

# Path relative to hooks.json (Codex resolves from hooks.json location).
HOOK_COMMAND="hooks/security-pre-tool.sh"

cat > "$HOOKS_JSON" <<EOF
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "$HOOK_COMMAND",
            "statusMessage": "DevCrew: checking command for secret writes",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
EOF

echo "[+] Deployed Codex hooks -> $HOOKS_JSON ($SCOPE scope)"

# ── Codex MCP servers ────────────────────────────────────────────────────────
# .codex/ is not committed and `apm install` does not write config.toml here,
# so restore the repo's MCP servers from the tracked source. Only for the
# DevCrew repo itself: a user's ~/.codex/config.toml and a consuming project's
# MCP servers are theirs to choose, and an existing file is never overwritten.
PACKAGE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
CONFIG_SOURCE="$SCRIPT_DIR/codex-config.toml"
CONFIG_TARGET="$CODEX_DIR/config.toml"
if [[ "$SCOPE" == "project" && "$CODEX_DIR" == "$PACKAGE_ROOT/.codex" && -f "$CONFIG_SOURCE" ]]; then
  if [[ -f "$CONFIG_TARGET" ]]; then
    echo "[i] $CONFIG_TARGET exists — left unchanged (source: scripts/codex-config.toml)"
  else
    cp "$CONFIG_SOURCE" "$CONFIG_TARGET"
    echo "[+] Created Codex MCP config -> $CONFIG_TARGET"
  fi
fi
echo "[i] The lint-check and eval-reminder prompt hooks are not deployed to Codex (command hooks only)."
