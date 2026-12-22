#!/usr/bin/env bash
set -euo pipefail

# Bootstraps a minimal .project-context.md in the current directory (the
# project root). APM does not run package scripts during `apm install`, so run
# this manually — usually through bootstrap.sh in this directory.
# The AI agent enriches the file later with conversational detail.
#
# Interactive on a terminal. With --yes, or when stdin is not a terminal, it
# writes option values and detected defaults without prompting. See --help.

CONTEXT_FILE=".project-context.md"

info()  { printf "\033[1;34m▸ %s\033[0m\n" "$1"; }
ok()    { printf "\033[1;32m✓ %s\033[0m\n" "$1"; }
warn()  { printf "\033[1;33m⚠ %s\033[0m\n" "$1"; }

usage() {
  cat <<'USAGE'
Usage: init-context.sh [options]

Creates .project-context.md in the current directory (run it from the project
root). Does nothing if the file already exists.

On a terminal it prompts for each value. A value passed as an option is not
prompted for. With --yes, or when stdin is not a terminal, it never prompts:
options and detected values are used, and anything unknown is left empty for
the AI agent to fill in.

Options:
  --name <name>            Project name (default: directory name)
  --discipline <value>     backend | frontend | fullstack | infrastructure
  --stack <text>           Free text, e.g. "Java 21, Spring Boot 3.3"
  --tracker <value>        github-issues | jira | linear | azure-devops | none
  --tracker-key <key>      Jira project key, Linear team key, or Azure DevOps project
  --tracker-repo <o/r>     Repository for github-issues, e.g. <org>/<repo>
  --execution <value>      local | background | async | manual (default: local)
  --git-platform <value>   github | ghe | gitlab | bitbucket | azure-repos
  -y, --yes                Do not prompt
  -h, --help               Show this help

Examples:
  init-context.sh
  init-context.sh --yes --tracker jira --tracker-key PROJ --git-platform gitlab
USAGE
}

die() { printf "init-context.sh: %s\n" "$1" >&2; echo "Try --help." >&2; exit 2; }

# one_of <option> <value> <allowed...>
one_of() {
  local opt="$1" val="$2"; shift 2
  local allowed
  for allowed in "$@"; do [[ "$val" == "$allowed" ]] && return 0; done
  die "invalid value '$val' for $opt (allowed: $*)"
}

ASSUME_YES=0
OPT_NAME="" OPT_DISCIPLINE="" OPT_STACK="" OPT_TRACKER="" OPT_TRACKER_KEY=""
OPT_TRACKER_REPO="" OPT_EXECUTION="" OPT_GIT_PLATFORM=""
HAS_STACK=0 HAS_TRACKER_KEY=0 HAS_TRACKER_REPO=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    -y|--yes) ASSUME_YES=1; shift ;;
    --name|--discipline|--stack|--tracker|--tracker-key|--tracker-repo|--execution|--git-platform)
      [[ $# -ge 2 ]] || die "$1 needs a value"
      case "$1" in
        --name) OPT_NAME="$2" ;;
        --discipline) one_of "$1" "$2" backend frontend fullstack infrastructure; OPT_DISCIPLINE="$2" ;;
        --stack) OPT_STACK="$2"; HAS_STACK=1 ;;
        --tracker) one_of "$1" "$2" github-issues jira linear azure-devops none; OPT_TRACKER="$2" ;;
        --tracker-key) OPT_TRACKER_KEY="$2"; HAS_TRACKER_KEY=1 ;;
        --tracker-repo) OPT_TRACKER_REPO="$2"; HAS_TRACKER_REPO=1 ;;
        --execution) one_of "$1" "$2" local background async manual; OPT_EXECUTION="$2" ;;
        --git-platform) one_of "$1" "$2" github ghe gitlab bitbucket azure-repos; OPT_GIT_PLATFORM="$2" ;;
      esac
      shift 2 ;;
    *) die "unknown option '$1'" ;;
  esac
done
[[ -t 0 ]] || ASSUME_YES=1

# ask <variable> <prompt> — reads an answer, or leaves the variable empty when
# running non-interactively so the caller's default applies.
ask() {
  local __var="$1" __reply=""
  if [[ $ASSUME_YES -eq 0 ]]; then
    read -rp "$2" __reply || true
  fi
  printf -v "$__var" '%s' "$__reply"
}

# say — prompt chrome (menus, blank lines); silent when not prompting.
say() { [[ $ASSUME_YES -eq 1 ]] || echo "$@"; }

# ── Skip if already exists ───────────────────────────────────────────────────

if [[ -f "$CONTEXT_FILE" ]]; then
  ok "$CONTEXT_FILE already exists — skipping (agent will enrich on next run)"
  exit 0
fi

# A linked git worktree reads the main checkout's file when it has none of its
# own; creating one here would shadow it, so leave it to the human.
found=$(bash "$(dirname "${BASH_SOURCE[0]}")/find-context.sh" 2>/dev/null || true)
if [[ "$found" == main-checkout\ * ]]; then
  ok "Using the main checkout's ${found#main-checkout } — skipping (create one here only to override it for this worktree)"
  exit 0
fi

# ── Detect defaults ──────────────────────────────────────────────────────────

DEFAULT_NAME=$(basename "$(pwd)")
DEFAULT_DATE=$(date +%Y-%m-%d)

detect_git_platform() {
  local url
  url=$(git remote get-url origin 2>/dev/null || echo "")
  case "$url" in
    *github.com*)       echo "github" ;;
    *gitlab.com*)       echo "gitlab" ;;
    *bitbucket.org*)    echo "bitbucket" ;;
    *dev.azure.com*|*visualstudio.com*) echo "azure-repos" ;;
    *github.*)          echo "ghe" ;;
    *)                  echo "" ;;
  esac
}

detect_discipline() {
  if [[ -f "pom.xml" || -f "build.gradle" || -f "go.mod" || -f "Cargo.toml" ]]; then
    echo "backend"
  elif [[ -f "angular.json" || -f "vite.config.ts" || -f "vite.config.js" ]]; then
    echo "frontend"
  elif [[ -f "next.config.js" || -f "next.config.mjs" || -f "next.config.ts" || -f "nuxt.config.ts" ]]; then
    echo "fullstack"
  elif [[ -f "package.json" ]]; then
    if grep -q '"react"' package.json 2>/dev/null; then
      echo "frontend"
    elif grep -q '"express"\|"fastify"\|"@nestjs"' package.json 2>/dev/null; then
      echo "backend"
    else
      echo ""
    fi
  elif [[ -f "requirements.txt" || -f "pyproject.toml" ]]; then
    echo "backend"
  else
    echo ""
  fi
}

GIT_PLATFORM=$(detect_git_platform)
DISCIPLINE=$(detect_discipline)

# ── Collect values (options first, then prompts, then detected defaults) ─────

[[ $ASSUME_YES -eq 1 ]] || info "Setting up project context (.project-context.md)"
say ""

if [[ -n "$OPT_NAME" ]]; then
  PROJECT_NAME="$OPT_NAME"
else
  ask PROJECT_NAME "  Project name [$DEFAULT_NAME]: "
  PROJECT_NAME="${PROJECT_NAME:-$DEFAULT_NAME}"
fi

if [[ -n "$OPT_DISCIPLINE" ]]; then
  DISCIPLINE="$OPT_DISCIPLINE"
elif [[ -n "$DISCIPLINE" ]]; then
  ask DISC_INPUT "  Discipline — detected: $DISCIPLINE [backend/frontend/fullstack/infrastructure]: "
  DISCIPLINE="${DISC_INPUT:-$DISCIPLINE}"
else
  ask DISCIPLINE "  Discipline [backend/frontend/fullstack/infrastructure]: "
  # Non-interactive: leave unknown values empty for the agent to detect.
  [[ $ASSUME_YES -eq 1 ]] || DISCIPLINE="${DISCIPLINE:-backend}"
fi

if [[ $HAS_STACK -eq 1 ]]; then
  STACK="$OPT_STACK"
else
  ask STACK "  Stack (e.g., 'Java 21, Spring Boot 3.3, PostgreSQL 16'): "
fi

if [[ -n "$OPT_TRACKER" ]]; then
  TRACKER="$OPT_TRACKER"
else
  say ""
  say "  Task tracker:"
  say "    1) github-issues"
  say "    2) jira"
  say "    3) linear"
  say "    4) azure-devops"
  say "    5) none"
  ask TRACKER_CHOICE "  Choose [1-5, default=5]: "
  case "${TRACKER_CHOICE:-5}" in
    1) TRACKER="github-issues" ;;
    2) TRACKER="jira" ;;
    3) TRACKER="linear" ;;
    4) TRACKER="azure-devops" ;;
    *) TRACKER="none" ;;
  esac
fi

TRACKER_KEY="$OPT_TRACKER_KEY"
TRACKER_REPO="$OPT_TRACKER_REPO"
if [[ $HAS_TRACKER_KEY -eq 0 ]]; then
  case "$TRACKER" in
    jira)         ask TRACKER_KEY "  Jira project key (e.g., PROJ): " ;;
    linear)       ask TRACKER_KEY "  Linear team key (e.g., ENG): " ;;
    azure-devops) ask TRACKER_KEY "  Azure DevOps project name: " ;;
  esac
fi
if [[ "$TRACKER" == "github-issues" && $HAS_TRACKER_REPO -eq 0 ]]; then
  DEFAULT_REPO=$(git remote get-url origin 2>/dev/null | sed -E 's#^(https?://|ssh://)?(git@)?[^/:]+[:/]##; s#\.git$##' || echo "")
  ask TRACKER_REPO "  GitHub repo for issues [$DEFAULT_REPO]: "
  TRACKER_REPO="${TRACKER_REPO:-$DEFAULT_REPO}"
fi

if [[ -n "$OPT_EXECUTION" ]]; then
  EXECUTION="$OPT_EXECUTION"
else
  say ""
  say "  Execution mode:"
  say "    1) local      — subagents in current IDE"
  say "    2) background — Cursor Background Agents / Claude Code --background"
  say "    3) async      — decompose into tracker tasks"
  say "    4) manual     — produce plan only"
  ask EXEC_CHOICE "  Choose [1-4, default=1]: "
  case "${EXEC_CHOICE:-1}" in
    2) EXECUTION="background" ;;
    3) EXECUTION="async" ;;
    4) EXECUTION="manual" ;;
    *) EXECUTION="local" ;;
  esac
fi

if [[ -n "$OPT_GIT_PLATFORM" ]]; then
  GIT_PLATFORM="$OPT_GIT_PLATFORM"
elif [[ -n "$GIT_PLATFORM" ]]; then
  ask GP_INPUT "  Git platform — detected: $GIT_PLATFORM [github/ghe/gitlab/bitbucket/azure-repos]: "
  GIT_PLATFORM="${GP_INPUT:-$GIT_PLATFORM}"
else
  ask GIT_PLATFORM "  Git platform [github/ghe/gitlab/bitbucket/azure-repos]: "
  [[ $ASSUME_YES -eq 1 ]] || GIT_PLATFORM="${GIT_PLATFORM:-github}"
fi

# ── Write file ───────────────────────────────────────────────────────────────

cat > "$CONTEXT_FILE" <<EOF
---
project-name: $PROJECT_NAME
discipline: $DISCIPLINE
stack: "$STACK"
tracker: $TRACKER
tracker-project-key: "$TRACKER_KEY"
tracker-repo: "$TRACKER_REPO"
execution: $EXECUTION
git-platform: $GIT_PLATFORM
migration-mode: false
created: $DEFAULT_DATE
last-updated: $DEFAULT_DATE
---

## Architecture Overview

<!-- High-level system description — the AI agent will enrich this section -->

## Technology Decisions

<!-- Key tech choices with rationale — the AI agent will enrich this section -->

## Team Conventions

<!-- Branching strategy, PR policy, naming conventions -->

## Notes

<!-- Anything else the team wants to persist across sessions -->
EOF

say ""
ok "Created $CONTEXT_FILE"
[[ $ASSUME_YES -eq 1 ]] || info "The AI agent will enrich this file with additional detail on the next Engineering Flow run."
