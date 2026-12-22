#!/usr/bin/env bash
# Context test: a linked git worktree with no .project-context.md of its own
# reads the main checkout's file, read only; a file in the worktree wins.
#
# Builds a throwaway repository with a main checkout and a linked worktree,
# runs memory-management/scripts/find-context.sh in each, and checks which file
# it picks and that ui-evidence-posting is read from it.
#
# Exit 0 when every check passes, 1 otherwise.
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
FIND="$REPO_ROOT/.apm/skills/memory-management/scripts/find-context.sh"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
WORK="$(cd "$WORK" && pwd -P)"

passed=0
failed=0
check() { # check <name> <expected> <actual>
  if [[ "$2" == "$3" ]]; then passed=$((passed + 1)); else failed=$((failed + 1)); printf '  FAIL  %s: expected [%s], got [%s]\n' "$1" "$2" "$3"; fi
}
field() { sed -n "s/^$1: *//p" "$2"; }

main="$WORK/main"
git init -q "$main"
git -C "$main" -c user.name=t -c user.email=t@example.com commit -q --allow-empty -m init
printf -- '---\nui-evidence-posting: standing\n---\n' > "$main/.project-context.md"  # untracked, as in a local-only file
git -C "$main" worktree add -q "$WORK/wt" -b wt-branch

# 1. The main checkout reads its own file.
out=$(cd "$main" && "$FIND")
check "main checkout source" "project $main/.project-context.md" "$out"

# 2. A worktree without the file falls back to the main checkout's.
out=$(cd "$WORK/wt" && "$FIND")
check "worktree fallback source" "main-checkout $main/.project-context.md" "$out"
check "worktree fallback ui-evidence-posting" "standing" "$(field ui-evidence-posting "${out#* }")"

# 3. The fallback also works from a subdirectory of the worktree.
mkdir -p "$WORK/wt/sub/dir"
out=$(cd "$WORK/wt/sub/dir" && "$FIND")
check "worktree subdirectory fallback" "main-checkout $main/.project-context.md" "$out"

# 4. Read only: bootstrapping in the worktree neither creates a file that
#    shadows the main checkout's nor changes the main checkout's file.
sum() { shasum -a 256 "$1" | cut -d' ' -f1; }
before=$(sum "$main/.project-context.md")
INIT="$REPO_ROOT/.apm/skills/memory-management/scripts/init-context.sh"
(cd "$WORK/wt" && bash "$INIT" --yes >/dev/null 2>&1 </dev/null)
check "init-context skips in worktree" "no" "$([[ -f "$WORK/wt/.project-context.md" ]] && echo yes || echo no)"
check "main checkout file unchanged" "$before" "$(sum "$main/.project-context.md")"

# 5. A file in the worktree itself wins.
printf -- '---\nui-evidence-posting: ask\n---\n' > "$WORK/wt/.project-context.md"
out=$(cd "$WORK/wt" && "$FIND")
check "worktree own file wins" "project $WORK/wt/.project-context.md" "$out"
check "worktree own ui-evidence-posting" "ask" "$(field ui-evidence-posting "${out#* }")"
rm "$WORK/wt/.project-context.md"

# 6. No file anywhere: none.
rm "$main/.project-context.md"
out=$(cd "$WORK/wt" && "$FIND")
check "no file anywhere" "none" "$out"

# 7. A bare repository at <dir>/.git has no main checkout to read from.
bare="$WORK/bareproj"
git init -q --bare "$bare/.git"
git -C "$main" push -q "$bare/.git" HEAD:refs/heads/trunk
printf -- '---\nui-evidence-posting: standing\n---\n' > "$bare/.project-context.md"
git --git-dir="$bare/.git" worktree add -q "$WORK/bare-wt" trunk
out=$(cd "$WORK/bare-wt" && "$FIND")
check "bare repository has no main checkout" "none" "$out"

# 8. Outside git: only the current directory counts.
mkdir -p "$WORK/plain"
out=$(cd "$WORK/plain" && GIT_CEILING_DIRECTORIES="$WORK" "$FIND")
check "outside git" "none" "$out"

printf '%d passed, %d failed\n' "$passed" "$failed"
[[ "$failed" -eq 0 ]]
