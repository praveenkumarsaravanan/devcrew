#!/usr/bin/env bash
# Post-install fix-ups after `apm install`. APM does not run package scripts
# during install, so invoke this explicitly:
#   - in the DevCrew repo:      apm run postinstall
#   - in a consuming project:   bash apm_modules/<org>/devcrew/scripts/post-install.sh
#
# What it does:
# - Cursor commands: copies .prompt.md files to .cursor/commands/ where APM did
#   not deploy them (APM releases without Cursor command support) and removes
#   commands that duplicate a skill of the same name or a global command.
# - Claude commands: removes commands that duplicate a skill of the same name.
#   Only files DevCrew installed are overwritten or removed (see "Ownership").
# - Codex: deploys the Codex-native command hook (the secret-write guard). The
#   prompt hooks in packages/devcrew-hooks are not sent to Codex.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# The project being set up. When this package is installed as a dependency it
# lives under <project>/apm_modules/..., so the project is the directory above
# apm_modules; otherwise it is this repository. DEVCREW_PROJECT_ROOT overrides.
if [[ -n "${DEVCREW_PROJECT_ROOT:-}" ]]; then
  PROJECT_ROOT="$DEVCREW_PROJECT_ROOT"
elif [[ "$PACKAGE_ROOT" == */apm_modules/* ]]; then
  PROJECT_ROOT="${PACKAGE_ROOT%%/apm_modules/*}"
else
  PROJECT_ROOT="$PACKAGE_ROOT"
fi
export DEVCREW_PROJECT_ROOT="$PROJECT_ROOT"

SOURCE_DIR="$PACKAGE_ROOT/.apm/prompts"
USER_CURSOR_DIR="$HOME/.cursor"
PROJECT_CURSOR_DIR="$PROJECT_ROOT/.cursor"

is_global() {
  [[ "${APM_GLOBAL:-}" == "1" ]] || [[ "${1:-}" == "--global" ]]
}

# ── Ownership ────────────────────────────────────────────────────────────────
# This script only overwrites or removes a file DevCrew installed. A file counts
# as DevCrew's when APM recorded deploying it (the scope's apm.lock.yaml) or
# when this script copied it there on an earlier run (the .devcrew-installed
# manifest beside it). Anything else is the user's and is left alone, even when
# it has the same name as a DevCrew command.

if is_global "$@"; then
  SCOPE_ROOT="$HOME"
  LOCKFILE="$HOME/.apm/apm.lock.yaml"
else
  SCOPE_ROOT="$PROJECT_ROOT"
  LOCKFILE="$PROJECT_ROOT/apm.lock.yaml"
fi

# in_list <file> <line>: true when <file> has a line equal to <line>, ignoring
# leading whitespace.
in_list() {
  [[ -f "$1" ]] || return 1
  awk -v want="$2" '{ sub(/^[ \t]+/, ""); if ($0 == want) found = 1 } END { exit !found }' "$1"
}

# devcrew_owns <absolute file path>
devcrew_owns() {
  local file="$1"
  local rel="${file#"$SCOPE_ROOT"/}"
  in_list "$LOCKFILE" "- $rel" && return 0
  in_list "$(dirname "$file")/.devcrew-installed" "$(basename "$file")"
}

# record_installed <absolute file path>: note that this script created the file.
record_installed() {
  local manifest
  manifest="$(dirname "$1")/.devcrew-installed"
  in_list "$manifest" "$(basename "$1")" || basename "$1" >> "$manifest"
}

# remove_if_owned <absolute file path>: 0 when the file is gone afterwards.
remove_if_owned() {
  local file="$1"
  [[ -e "$file" ]] || return 0
  if devcrew_owns "$file"; then
    rm -f "$file"
    return 0
  fi
  echo "[i] Kept $file — DevCrew did not install it."
  return 1
}

# ── Cursor prompts ───────────────────────────────────────────────────────────

if [[ -d "$SOURCE_DIR" ]]; then
  if is_global "$@"; then
    CURSOR_BASE="$USER_CURSOR_DIR"
    SCOPE="user"
  elif [[ -d "$PROJECT_CURSOR_DIR" ]]; then
    CURSOR_BASE="$PROJECT_CURSOR_DIR"
    SCOPE="project"
  else
    CURSOR_BASE=""
    SCOPE=""
  fi

  if [[ -n "$CURSOR_BASE" ]]; then
    TARGET_DIR="$CURSOR_BASE/commands"
    mkdir -p "$TARGET_DIR"

    count=0
    skipped=0
    for src in "$SOURCE_DIR"/*.prompt.md; do
      [[ -f "$src" ]] || continue
      name="$(basename "$src" .prompt.md)"
      filename="${name}.md"

      # Skills with the same name are already slash-invokable via .agents/skills/.
      if [[ -f "$PACKAGE_ROOT/.apm/skills/${name}/SKILL.md" ]]; then
        remove_if_owned "$TARGET_DIR/$filename" || true
        skipped=$((skipped + 1))
        continue
      fi

      # Project scope: skip when global already has this command (avoids palette duplicates).
      if [[ "$SCOPE" == "project" && -f "$USER_CURSOR_DIR/commands/$filename" ]]; then
        remove_if_owned "$TARGET_DIR/$filename" || true
        skipped=$((skipped + 1))
        continue
      fi

      # APM deploys Cursor commands itself on current releases, so an existing
      # file is APM's (or the user's) and stays. Copy only where the command is
      # missing, or where an earlier run of this script put it.
      if [[ ! -e "$TARGET_DIR/$filename" ]]; then
        cp "$src" "$TARGET_DIR/$filename"
        record_installed "$TARGET_DIR/$filename"
        count=$((count + 1))
      elif in_list "$TARGET_DIR/.devcrew-installed" "$filename"; then
        cp "$src" "$TARGET_DIR/$filename"
        count=$((count + 1))
      fi
    done

    if [[ $count -gt 0 ]]; then
      echo "[+] Deployed $count prompt(s) -> $TARGET_DIR/ ($SCOPE scope)"
    elif [[ $skipped -gt 0 ]]; then
      echo "[i] Skipped $skipped prompt(s) in $SCOPE scope (skill collision or already in global commands)"
    else
      echo "[i] Cursor commands already deployed by APM -> $TARGET_DIR/ ($SCOPE scope)"
    fi
  elif ! is_global "$@"; then
    echo "[i] No .cursor/ directory in project — skipping project prompts. Use --global for ~/.cursor."
  fi
else
  echo "[i] No .apm/prompts/ directory found — skipping Cursor prompt deploy."
fi

# ── Claude commands ──────────────────────────────────────────────────────────
# APM deploys every prompt as a Claude command. A prompt that has a skill of
# the same name is already invokable as that skill, so drop the command copy.

CLAUDE_COMMANDS_DIR="$SCOPE_ROOT/.claude/commands"

if [[ -d "$SOURCE_DIR" && -d "$CLAUDE_COMMANDS_DIR" ]]; then
  removed=0
  for src in "$SOURCE_DIR"/*.prompt.md; do
    [[ -f "$src" ]] || continue
    name="$(basename "$src" .prompt.md)"
    if [[ -f "$PACKAGE_ROOT/.apm/skills/${name}/SKILL.md" && -f "$CLAUDE_COMMANDS_DIR/${name}.md" ]]; then
      if remove_if_owned "$CLAUDE_COMMANDS_DIR/${name}.md"; then
        removed=$((removed + 1))
      fi
    fi
  done
  if [[ $removed -gt 0 ]]; then
    echo "[+] Removed $removed Claude command(s) that duplicate a skill -> $CLAUDE_COMMANDS_DIR/"
  fi
fi

# ── Codex hooks ────────────────────────────────────────────────────────────────

if is_global "$@"; then
  bash "$SCRIPT_DIR/setup-codex-hooks.sh" --global
elif [[ -d "$PROJECT_ROOT/.codex" ]]; then
  bash "$SCRIPT_DIR/setup-codex-hooks.sh"
else
  echo "[i] No project .codex/ directory — skipping project Codex hooks. Use --global for ~/.codex."
fi
