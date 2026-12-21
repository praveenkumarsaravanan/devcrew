#!/usr/bin/env bash
set -euo pipefail

# One-step project bootstrap: creates .project-context.md and .memory.md
# (plus .memory/) in the current directory. Safe to re-run — existing files
# are left untouched.
#
# This script ships inside the memory-management skill, so `apm install`
# deploys it into every project that depends on DevCrew. From the project root:
#
#   bash .agents/skills/memory-management/scripts/bootstrap.sh
#
# (Claude-only installs: .claude/skills/memory-management/scripts/bootstrap.sh)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

QUIET=0
for arg in "$@"; do
  case "$arg" in
    -h|--help)
      cat <<'USAGE'
Usage: bootstrap.sh [init-context options]

Creates .project-context.md, .memory.md and .memory/ in the current directory
(run it from the project root). Existing files are left untouched.

Runs init-context.sh with the options given here, then init-memory.sh. On a
terminal it prompts for the project values; with --yes, or when stdin is not a
terminal, it never prompts and prints one line per file created.

Options (all passed to init-context.sh; see its --help for allowed values):
  --name, --discipline, --stack, --tracker, --tracker-key, --tracker-repo,
  --execution, --git-platform
  -y, --yes     Do not prompt
  -h, --help    Show this help

Examples:
  bootstrap.sh
  bootstrap.sh --yes --tracker linear --tracker-key ENG --git-platform github
USAGE
      exit 0 ;;
    -y|--yes) QUIET=1 ;;
  esac
done
[[ -t 0 ]] || QUIET=1

bash "$SCRIPT_DIR/init-context.sh" "$@"
if [[ $QUIET -eq 1 ]]; then
  bash "$SCRIPT_DIR/init-memory.sh" --quiet
else
  bash "$SCRIPT_DIR/init-memory.sh"
fi
