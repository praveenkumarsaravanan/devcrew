#!/usr/bin/env bash
set -euo pipefail

# Prints which .project-context.md to read for the current directory, as
# "<source> <path>" on one line, where <source> is:
#
#   project        the file at the root of this working tree
#   main-checkout  this is a linked git worktree with no file of its own, so the
#                  main checkout's file is used, read only
#   none           no file to read (prints "none" alone)
#
# A file in the working tree itself always wins. The main checkout is the
# directory above the common git directory, only when that directory is named
# .git and is not a bare repository (a bare repository, even one at
# <dir>/.git, has no main checkout to read from).
#
# Exit status: 0 whenever it prints a result, including "none"; non-zero only
# when git itself fails unexpectedly.

CONTEXT_FILE=".project-context.md"

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  sed -n '4,18p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
  exit 0
fi

if ! root=$(git rev-parse --show-toplevel 2>/dev/null); then
  # Not a git repository: only the current directory counts.
  if [[ -f "$CONTEXT_FILE" ]]; then echo "project $PWD/$CONTEXT_FILE"; else echo "none"; fi
  exit 0
fi

if [[ -f "$root/$CONTEXT_FILE" ]]; then
  echo "project $root/$CONTEXT_FILE"
  exit 0
fi

git_dir=$(cd "$(git rev-parse --git-dir)" && pwd -P)
common_dir=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)

if [[ "$git_dir" != "$common_dir" && "$(basename "$common_dir")" == ".git" \
      && "$(git --git-dir="$common_dir" rev-parse --is-bare-repository)" != "true" ]]; then
  main_checkout=$(dirname "$common_dir")
  if [[ -f "$main_checkout/$CONTEXT_FILE" ]]; then
    echo "main-checkout $main_checkout/$CONTEXT_FILE"
    exit 0
  fi
fi

echo "none"
