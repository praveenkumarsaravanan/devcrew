---
name: release-train
description: >
  Run a recurring release train across several repositories: the pre-cut check,
  cutting or syncing release branches, deploying to a test environment in waves,
  release tags with what each tag needs deployed, the back-merge pull requests
  into the default branch after production, and read-only reminders. Every write
  waits for the human's yes to an exact list. Use for "cut the release", "deploy
  the release branches to QA", "what is the next tag", "what does this tag need
  deployed", "open the release-to-main PRs", or a scheduled release run.
---

# Release Train

## Trigger

Activate this skill when:

- It is cut day, or the user asks to cut, create or sync release branches
- The user asks to deploy release branches to a test environment, or to watch those runs
- QA signed off and the user asks for release tags, the next tag number, or what a tag needs deployed
- Production is done and the back-merge pull requests (release branch into the default branch) are due
- A scheduled reminder or release run fires

Not for: the go/no-go decision (`release-manager` agent, `/release-readiness`), the evidence bundle for a risky release (`release-evidence`), or versioning this package itself (`git-release-tag`). This skill carries out the train; those decide whether it should leave.

## Settings

Read these from `.project-context.md` (in a linked worktree without its own file, the main checkout's file, read only; see `memory-management` `references/context-format.md`, Where to Read It) (`release-train:` block, keys in `memory-management` `references/context-format.md`) or the team's overlay. Ask once for any that is missing, and never guess a repo, environment or pipeline.

| Setting | Example |
|---|---|
| Release repos | `<git-host>:<org>/backend`, `<org>/frontend`, … with, per repo, whether it gets a release branch, tags and a back-merge |
| Repos that always deploy the default branch | infrastructure repos whose build ignores release refs |
| Version source | the current sprint in `<tracker>` (`4.12`), a calendar, or a version file |
| Branch and tag names | `release/<version>.0`; tags `v<version>.<n>` (annotated) |
| Cadence and calendar | cut every other Wednesday 12:00 `<tz>`; production the following Tuesday; skipped cycles |
| Test environment and deploy waves | `qa`: wave 1 infrastructure, wave 2 applications, wave 3 end-to-end suite |
| Environments the agent may start | test environments only, unless the human says otherwise for that run |
| Deploy console | `<ci-dashboard>` and how it is reached (API, CLI, or a signed-in browser window) |
| Default deploy scope | the console's option for a whole-repository deploy (for example "entire repo"), or a list of units per repo |
| Feature-flag fallback rule | for example: turn the flag itself off, never its variants |
| Back-merge title and fallback branch | `<ticket-or-none>: chore(release): merge release/<version>.0 into <default-branch>` |

## Workflow

### 0. The confirmation gate (every write)

Every branch, sync, tag, pipeline run and pull request follows the same gate:

1. Read the current state (read-only).
2. Post the **exact list** of what would be done: one row per repo with the repo, the branch or tag, create or sync, and the commit (8 characters). For tags add what the tag needs deployed (step 4).
3. Stop. Act only on a clear yes to that list. A changed list needs a new yes; "go ahead" given for another list does not count.
4. Before each write, re-read the ref. If the branch moved since the list was confirmed, stop and ask again.
5. Act on exactly the confirmed list, then verify from the remote (`git ls-remote`, the host's API) and report.

Scheduled runs and reminders stop at step 3. They read, report and ask; they never write.

### 1. Pre-cut check (read-only)

- Version: read it from the version source (for a sprint, the active sprint's name). The branch name follows from it.
- Readiness: count the tickets in the release (fix version or sprint) and how many are not done.
- Refs without cloning: `git ls-remote --heads --tags <clone-url>` per release repo. Note the default-branch commit, whether the release branch exists, and the latest tag (`sort -V`; ignore old tags that do not match the pattern).
- If the release branch already exists, see what a sync brings: commits on the default branch that the release branch lacks, and the reverse. If the release branch has commits the default branch lacks, the sync is a real merge, not a fast-forward; say so in the list.

### 2. Cut or sync (after the yes)

- **Create:** create the branch at the **confirmed commit hash**, not at the name of the default branch, so it matches the list (the host's create-branch API, or `git push <url> <sha>:refs/heads/release/<version>.0` from a `--filter=blob:none --no-checkout` clone).
- **Branch exists at cut time:** do not create another; sync the default branch into it.
- **Sync:** in a temporary folder outside any working copy (`mktemp -d`), clone with `--filter=blob:none`, check out the release branch, merge `origin/<default-branch>`. On any conflict: abort, change nothing, report the files. If the push is refused by branch permissions, do not work around it; offer a pull request from the default branch into the release branch instead. Delete the temporary folder.
- Repos that always deploy the default branch get no release branch.

### 3. Deploy to the test environment in waves (after the yes)

Post the cards or pipelines, the ref and the options for each, and wait for the yes. Then:

1. **Wave 1, infrastructure:** start the infrastructure pipelines. If one fails, stop, start nothing else, and report the pipeline, its ref and the failing log lines at once.
2. **A wave counts as succeeded only when every run in it succeeded and its run log shows the confirmed ref** ("Deploying <ref> (<sha>) to <env>"), not only the pipeline card: a card can show the pipeline's own source commit, and some builds deploy the default branch whatever ref they are given. A run that deployed another ref is a failure; report it with the ref it deployed.
3. **Retrying a failed run is a new list.** Propose the retry (pipeline, ref, options) and wait for a yes to it; the yes to the wave does not cover a retry. Retry only what failed.
4. **Wave 2, applications:** only after wave 1 counts as succeeded, start them in parallel, each on its confirmed ref and options (the default deploy scope from Settings unless the list says otherwise), then confirm each ref in its run log as in item 2.
5. **Wave 3, end-to-end suite:** only after every application it tests counts as succeeded, never alongside them, with the team's standard settings (tags, workers).
6. **Watch every run to its end.** Report once when all succeeded, and each failure at once with the pipeline, commit and failing log lines. If runs are still going when the turn must end, schedule a one-time re-check and say so.

If the console is a signed-in web page driven through browser automation, follow [references/deploy-console.md](references/deploy-console.md).

### 4. Tags and what they need deployed (after QA sign-off and the yes)

- Starts only when the human says QA signed off.
- **Next tag:** the highest existing `v<version>.<n>` plus one, or `.0` when none exists. Read the newest tags first: the team may tag fixes on the release branch themselves during QA week, and repos can be at different numbers. A separate tag series (a suffix such as `-hotfix`) is numbered on its own; ask before proposing one.
- If the latest tag already points at the branch tip, no new tag is needed; say so.
- **Create:** in a temporary folder, fetch the confirmed commit (`git fetch --depth 1 <url> <sha>`), check that `FETCH_HEAD` equals the confirmed commit, `git tag -a v<version>.<n> FETCH_HEAD -m 'Release v<version>.<n>'`, push the tag ref. Never move or delete an existing tag.
- **What to deploy:** with every tag proposed or created, list the services or apps it needs deployed, from the diff against the previous tag of the same repo. Method in [references/what-to-deploy.md](references/what-to-deploy.md).

### 5. Staging and production

- Deploying to staging or production, and toggling feature flags there, is the human's call for that run. Prepare the list and the order; start nothing without a yes naming that environment.
- **Feature-flag fallback check** before production (when the team does one): follow the team's flag rule from Settings, in the agreed window and with the product owner's alignment. Record who signed off.
- The production window and where release talk happens (a chat thread, a meeting) are team settings; report there or hand the summary to the human when the agent has no access.

### 6. Back-merge into the default branch (after production, after the yes)

- Release day only, after production is done. If unsure whether it is done, open nothing and ask.
- Per repo with a release branch: is a back-merge pull request already open, and how many commits does the default branch lack? Zero commits means none is needed.
- Open the pull request from the release branch, with the team's title, keeping the source branch (do not let the host close it on merge). If the host refuses it (a branch naming rule), create the team's helper branch at the release branch commit and open it from there; say which way was used and why.
- **Leave it open. Never merge, approve or decline it.**
- Verify what was created with a second read. CLIs can misreport: a list filtered to open pull requests may also return merged ones (check each `state`), and a create command may print an empty result although it worked.

### 7. Reminders and scheduled runs

- Typical set (all read-only): the day before a cut (version, branch name, readiness counts); the morning before production (QA sign-off, the tags it would propose, staging still to do); production morning (checklist); cut day (step 1 and the list, then wait).
- A two-week train on a weekly scheduler needs a week-parity guard and explicit skip dates for skipped cycles. Check the guard after any calendar change.

## Output

- **Proposal:** a table, one row per repo (repo, branch or tag, action, commit, deploy list), then the question.
- **Deploy report:** the wave checklist with each line ticked as it is done; failures at once.
- **Close:** what was created (with links), verified from the remote.

## Guardrails

- **No write without a yes to the exact list.** Scheduled runs never write.
- **Act on confirmed hashes, not branch names.** Re-check before each write; a moved branch needs a new yes.
- **Stop on the first failure** in a deploy wave; never start the next wave until every run in this one succeeded on its confirmed ref. A retry needs its own yes.
- **Test environments only** unless the human names another environment for that run.
- **Never move or delete a tag. Never merge the back-merge pull request.**
- **Never work around branch protection or a refused push.** Report and offer a pull request.
- **Temporary clones only**, outside any working copy, deleted afterwards.
- **No secrets.** Never read tokens or cookies out of a browser, and never store credentials or webhook addresses.

## See Also

- **`release-manager`** agent and **`/release-readiness`** — go/no-go before staging or production.
- **`release-evidence`** — the evidence bundle for medium and high-risk releases.
- **`git-release-tag`** — versioning and releasing an APM package such as DevCrew itself (not a product release train).
- **`commit-message`** — merge commit messages for syncs.
