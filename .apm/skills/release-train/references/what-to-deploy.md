# What a release tag needs deployed

With every tag proposed or created, say which services or apps it needs deployed, compared with the previous tag of the same repository.

## Method

1. In a temporary folder: `git init -q`, then
   `git fetch --filter=blob:none <url> refs/tags/<old>:refs/tags/<old> refs/tags/<new>:refs/tags/<new>`
   and `git diff --name-only <old> <new>`.
   In zsh write `${old}:refs/...`, not `$old:refs`, or `:r` is read as a history modifier.
2. Map changed paths to deployable units with the repo's layout:
   - **Service-per-folder backend:** each changed top-level service folder is a service to deploy. Ignore changes only under test folders (`__tests__/`, `test/`).
   - **Shared code:** a change under a shared folder affects every service that imports the changed file. Find them with a depth-1 clone of the new tag and grep the import path, not the bare file name, which also matches longer names and comments: for `shared/money.ts`, `git grep -lE "from ['\"][./]*shared/money['\"]|require\(['\"][./]*shared/money['\"]\)" -- ':!**/__tests__/**'` (adapt the pattern to the language's import syntax and any path alias). When too many services are affected, recommend the whole-repository deploy (the default deploy scope in Settings).
   - **Monorepo frontend:** each changed `apps/<name>` is an app; a change in a shared package affects the apps that depend on it. Ignore CI-only folders (`.github/`).
3. **Flag slow or risky units:** a service whose deploy runs schema or data migrations can take far longer than the rest and print nothing until it ends. Say so in the list, so a silent run is not mistaken for a hang.

## Output

One line per repo: tag, previous tag, the units to deploy (or the whole repository, with the reason), and any slow or risky unit.
