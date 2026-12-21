# Platform Commands

Commands for each `git-platform` value in `.project-context.md`. Placeholders: `<git-host>`, `<org>`, `<project>`, `<workspace>`, `<repo>`, `<branch>`, `<base>`, `<number>`.

Prefer, in order: an MCP server for the platform if one is configured in the session, then the platform CLI, then the REST API. Never print or commit tokens; read them from the environment.

## Default branch (all platforms)

```bash
git symbolic-ref --quiet --short refs/remotes/origin/HEAD | sed 's|^origin/||'
git remote show origin | sed -n 's/.*HEAD branch: //p'   # fallback; asks the remote
```

`git remote set-head origin --auto` refreshes a stale or missing `origin/HEAD`.

## github / ghe — `gh`

For `ghe`, authenticate the host once (`gh auth login --hostname <git-host>`); `gh` then picks the host from the remote.

```bash
gh pr view --json number,state,baseRefName,url                 # PR for the current branch
gh pr create --base <base> --title "<title>" --body-file pr-body.md
gh pr edit <number> --title "<title>" --body-file pr-body.md
gh pr checks <number>
```

States: `OPEN`, `MERGED`, `CLOSED`.

## gitlab — `glab`

For self-managed GitLab: `glab auth login --hostname <git-host>`.

```bash
glab mr list --source-branch <branch> --all --output json      # MRs for the branch, any state (run read-only)
glab mr view --output json                                     # the open MR for the current branch

# Create, update, CI status — from the platform's documentation, not run against a live account:
glab mr create --target-branch <base> --title "<title>" --description "$(cat pr-body.md)" --yes
glab mr update <number> --title "<title>" --description "$(cat pr-body.md)"
glab ci status
```

`--yes` skips the confirmation prompt; without it `glab mr create` waits for input. States: `opened`, `merged`, `closed`.

## bitbucket — MCP server or REST

Bitbucket has no first-party CLI. Use a Bitbucket MCP server if one is configured; otherwise call the REST API with a credential from the environment.

**Authentication (Bitbucket Cloud).** The header depends on the kind of credential — pick the matching form and use it in place of `"${AUTH[@]}"` below:

| Credential | curl arguments |
| ---------- | -------------- |
| Repository, project, or workspace **access token** | `-H "Authorization: Bearer $BITBUCKET_TOKEN"` |
| Atlassian **API token** (user-scoped) | `-u "<atlassian-account-email>:$BITBUCKET_API_TOKEN"` (HTTP Basic; the user is the account email, not the Bitbucket username) |

App passwords are not listed: Atlassian stopped issuing them on September 9, 2025 and they stopped working on June 9, 2026. Replace one with an API token.

Both authentication forms are from the platform's documentation, not run against a live account.

Bitbucket Cloud (`api.bitbucket.org`):

```bash
AUTH=(-H "Authorization: Bearer $BITBUCKET_TOKEN")     # or: AUTH=(-u "<user>:$SECRET") — see the table

# Find a PR for the branch, in any state (run read-only against a public repository)
curl -s "${AUTH[@]}" \
  "https://api.bitbucket.org/2.0/repositories/<workspace>/<repo>/pullrequests?q=source.branch.name=%22<branch>%22&state=OPEN&state=MERGED&state=DECLINED&state=SUPERSEDED"

# Create — from the platform's documentation, not run against a live account
jq -n --arg t "<title>" --rawfile d pr-body.md \
  '{title:$t, description:$d, source:{branch:{name:"<branch>"}}, destination:{branch:{name:"<base>"}}}' |
curl -s -X POST "${AUTH[@]}" -H "Content-Type: application/json" \
  -d @- "https://api.bitbucket.org/2.0/repositories/<workspace>/<repo>/pullrequests"

# Update — from the platform's documentation, not run against a live account:
# PUT the same shape (title, description) to .../pullrequests/<number>
```

Bitbucket Data Center uses a different API (`https://<git-host>/rest/api/latest/projects/<project>/repos/<repo>/pull-requests`, with `fromRef`/`toRef` objects). Check the instance's REST documentation before calling it.

## azure-repos — MCP server, `az repos`, or REST

Use an Azure DevOps MCP server if one is configured. Otherwise use the Azure CLI. Every command in this section is from the platform's documentation, not run against a live account (flags were checked against `--help`):

```bash
az extension add --name azure-devops          # once
az devops configure --defaults organization=https://dev.azure.com/<org> project=<project>

az repos pr list --source-branch <branch> --status all --output json
az repos pr create --source-branch <branch> --target-branch <base> \
  --title "<title>" --description "$(cat pr-description.md)"
az repos pr update --id <number> --title "<title>" --description "$(cat pr-description.md)"
```

**Description limit — 4,000 characters.** Azure Repos rejects a longer PR description. (Microsoft's reference pages do not state the number; Microsoft's own Azure DevOps MCP server enforces "Max 4000 characters" on this field.) Check before creating, and never let the call fail or silently cut the text:

```bash
wc -m < pr-body.md        # character count of the full description
```

- **4,000 or fewer:** copy it unchanged — `cp pr-body.md pr-description.md`.
- **More than 4,000:** write a shortened `pr-description.md` that stays under 4,000 characters and keeps, in this order: Summary, Ticket, Discrepancies, and the ❌ lines of the test plan. End it with the line `Full description: see the first comment on this pull request.` Create the PR with the short description, then post the complete `pr-body.md` as the first comment thread:

  ```bash
  jq -n --rawfile c pr-body.md '{comments:[{parentCommentId:0, content:$c, commentType:1}], status:4}' > thread.json
  az devops invoke --area git --resource pullRequestThreads \
    --route-parameters project=<project> repositoryId=<repo> pullRequestId=<number> \
    --http-method POST --in-file thread.json --api-version 7.1
  ```

  `status: 4` creates the thread as **closed**. An active thread (`status: 1`) would count as an unresolved comment and block completion of the PR under a "comment resolution" branch policy.

  (REST: `POST https://dev.azure.com/<org>/<project>/_apis/git/repositories/<repo>/pullRequests/<number>/threads?api-version=7.1`.) On later updates, rewrite both the short description and the comment. Delete `pr-description.md` and `thread.json` afterwards.

The same rule applies to any platform that rejects a description for length: shorten, link, and post the full text as the first comment.

Authenticate with `az login`, or set `AZURE_DEVOPS_EXT_PAT` to a personal access token. States: `active`, `completed`, `abandoned`.

REST fallback: `POST https://dev.azure.com/<org>/<project>/_apis/git/repositories/<repo>/pullrequests?api-version=7.1` with `sourceRefName` and `targetRefName` as full refs (`refs/heads/<branch>`).

## What has been run

| Platform | Verified | Not run |
| -------- | -------- | ------- |
| github / ghe | All four commands, against a live repository | — |
| gitlab | Flags checked against `glab` 1.140.0 `--help`; `glab mr list --source-branch … --all --output json` run read-only against a public project | `glab mr create`, `glab mr update`, `glab ci status`, `glab mr view` (need an authenticated project) |
| bitbucket | The find-PR query, read-only, unauthenticated, against a public repository | Create, update, and both authentication forms |
| azure-repos | Flags checked against the `azure-devops` extension's `--help` | Every command, including the full-text comment thread (needs an Azure DevOps organization) |

Every command in the "Not run" column is from the platform's documentation, not run against a live account, and is labelled so where it appears above. If one fails, read the tool's `--help` or the platform's API reference and adjust rather than retrying; report the corrected command so this file can be updated.

## State mapping

| Meaning | github / ghe | gitlab | bitbucket | azure-repos |
| ------- | ------------ | ------ | --------- | ----------- |
| Open — reuse and update | `OPEN` | `opened` | `OPEN` | `active` |
| Merged — new branch, new PR | `MERGED` | `merged` | `MERGED` | `completed` |
| Closed — new branch, new PR | `CLOSED` | `closed` | `DECLINED`, `SUPERSEDED` | `abandoned` |
