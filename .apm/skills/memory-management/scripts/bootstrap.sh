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
#
# Pass --yes to accept detected defaults without prompting.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

bash "$SCRIPT_DIR/init-context.sh" "$@"
bash "$SCRIPT_DIR/init-memory.sh"
