#!/usr/bin/env bash
# Deploy Codex-native hooks (PascalCase events, command handlers).
# Codex requires command hooks, so the prompt hooks in packages/devcrew-hooks
# are not sent to Codex; this script deploys the secret-write guard instead.
# An existing hooks.json is merged into, never replaced (see "hooks.json" below).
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

# Path relative to hooks.json (Codex resolves from hooks.json location).
HOOK_COMMAND="hooks/security-pre-tool.sh"
MANIFEST="$HOOKS_BIN_DIR/.devcrew-installed"

# ── Hook script ──────────────────────────────────────────────────────────────
# Overwrite the deployed script only when it is DevCrew's: recorded in the
# .devcrew-installed manifest beside it, or (installs older than the manifest)
# carrying DevCrew's own block message. A file of yours with that name stays.

mkdir -p "$HOOKS_BIN_DIR"
chmod +x "$SOURCE_HOOK"

script_is_devcrews() {
  [[ -f "$MANIFEST" ]] && grep -qxF "$(basename "$DEPLOYED_HOOK")" "$MANIFEST" && return 0
  grep -q "Blocked by DevCrew security-guard" "$DEPLOYED_HOOK" 2>/dev/null
}

if [[ -e "$DEPLOYED_HOOK" ]] && ! script_is_devcrews; then
  echo "[!] Kept $DEPLOYED_HOOK — DevCrew did not install it. Codex hooks not changed."
  exit 0
fi

if ! cmp -s "$SOURCE_HOOK" "$DEPLOYED_HOOK"; then
  cp "$SOURCE_HOOK" "$DEPLOYED_HOOK"
fi
[[ -x "$DEPLOYED_HOOK" ]] || chmod +x "$DEPLOYED_HOOK"
grep -qxF "$(basename "$DEPLOYED_HOOK")" "$MANIFEST" 2>/dev/null || basename "$DEPLOYED_HOOK" >> "$MANIFEST"

# ── hooks.json ───────────────────────────────────────────────────────────────
# Merge, never replace. DevCrew's entry is the handler whose command is the
# script above (recorded in the manifest); only that handler is added or
# updated. Every other event, matcher group and handler in the file is kept.
# The file is written only when the merge changes it, and the previous file is
# copied to hooks.json.devcrew-backup once, before the first change.

if ! command -v python3 &>/dev/null; then
  if [[ -e "$HOOKS_JSON" ]]; then
    echo "[!] python3 not found — left $HOOKS_JSON unchanged. Add the DevCrew hook by hand (command: $HOOK_COMMAND)."
    exit 0
  fi
fi

if command -v python3 &>/dev/null; then
  merge_result=$(python3 - "$HOOKS_JSON" "$HOOK_COMMAND" <<'PY'
import json, os, shutil, sys

path, command = sys.argv[1], sys.argv[2]
desired = {
    "type": "command",
    "command": command,
    "statusMessage": "DevCrew: checking command for secret writes",
    "timeout": 30,
}

existed = os.path.exists(path)
if existed:
    try:
        with open(path, encoding="utf-8") as handle:
            original = handle.read()
        data = json.loads(original) if original.strip() else {}
    except (OSError, ValueError) as error:
        print(f"invalid: {error}")
        sys.exit(0)
    if not isinstance(data, dict) or not isinstance(data.get("hooks", {}), dict):
        print("invalid: expected an object with a 'hooks' object")
        sys.exit(0)
else:
    original, data = "", {}

before = json.dumps(data, sort_keys=True)
groups = data.setdefault("hooks", {}).setdefault("PreToolUse", [])
if not isinstance(groups, list):
    print("invalid: hooks.PreToolUse is not a list")
    sys.exit(0)

found = False
for group in groups:
    handlers = group.get("hooks") if isinstance(group, dict) else None
    if not isinstance(handlers, list):
        continue
    for index, handler in enumerate(handlers):
        if isinstance(handler, dict) and handler.get("command") == command:
            if found:
                continue
            found = True
            handlers[index] = dict(desired)
            # A group holding only DevCrew's handler is DevCrew's: keep its matcher current.
            if len(handlers) == 1:
                group["matcher"] = "Bash"
if not found:
    groups.append({"matcher": "Bash", "hooks": [dict(desired)]})

if existed and json.dumps(data, sort_keys=True) == before:
    print("unchanged")
    sys.exit(0)

backup = path + ".devcrew-backup"
made_backup = False
if existed and not os.path.exists(backup):
    shutil.copy2(path, backup)
    made_backup = True

temporary = path + ".devcrew-tmp"
with open(temporary, "w", encoding="utf-8") as handle:
    json.dump(data, handle, indent=2, ensure_ascii=False)
    handle.write("\n")
os.replace(temporary, path)
print("created" if not existed else ("merged-backup" if made_backup else "merged"))
PY
  )
else
  # No python3 and no hooks.json yet: write DevCrew's entry as the whole file.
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
  merge_result="created"
fi

case "$merge_result" in
  created)        echo "[+] Deployed Codex hooks -> $HOOKS_JSON ($SCOPE scope)" ;;
  merged)         echo "[+] Merged DevCrew's Codex hook into $HOOKS_JSON ($SCOPE scope); other entries kept" ;;
  merged-backup)  echo "[+] Merged DevCrew's Codex hook into $HOOKS_JSON ($SCOPE scope); other entries kept, previous file saved as hooks.json.devcrew-backup" ;;
  unchanged)      echo "[i] Codex hooks already up to date -> $HOOKS_JSON ($SCOPE scope)" ;;
  *)              echo "[!] Left $HOOKS_JSON unchanged — it is not a hooks file DevCrew can merge into (${merge_result#invalid: }). Fix it, then rerun." ;;
esac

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
