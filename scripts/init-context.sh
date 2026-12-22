#!/usr/bin/env bash
# Thin wrapper: the script ships inside the memory-management skill so that
# projects consuming DevCrew as an APM dependency receive it too.
exec bash "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/.apm/skills/memory-management/scripts/init-context.sh" "$@"
