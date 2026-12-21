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
glab mr view --output json                                     # MR for the current branch
glab mr create --target-branch <base> --title "<title>" --description "$(cat pr-body.md)"
glab mr update <number> --title "<title>" --description "$(cat pr-body.md)"
glab ci status
```

States: `opened`, `merged`, `closed`.

## bitbucket — MCP server or REST

Bitbucket has no first-party CLI. Use a Bitbucket MCP server if one is configured; otherwise call the REST API with a token from the environment.

Bitbucket Cloud (`api.bitbucket.org`):

```bash
# Find a PR for the branch (state: OPEN, MERGED, DECLINED, SUPERSEDED)
curl -s -H "Authorization: Bearer $BITBUCKET_TOKEN" \
  "https://api.bitbucket.org/2.0/repositories/<workspace>/<repo>/pullrequests?q=source.branch.name=%22<branch>%22&state=OPEN&state=MERGED&state=DECLINED"

# Create
jq -n --arg t "<title>" --rawfile d pr-body.md \
  '{title:$t, description:$d, source:{branch:{name:"<branch>"}}, destination:{branch:{name:"<base>"}}}' |
curl -s -X POST -H "Authorization: Bearer $BITBUCKET_TOKEN" -H "Content-Type: application/json" \
  -d @- "https://api.bitbucket.org/2.0/repositories/<workspace>/<repo>/pullrequests"

# Update: PUT the same shape (title, description) to .../pullrequests/<number>
```

Bitbucket Data Center uses a different API (`https://<git-host>/rest/api/latest/projects/<project>/repos/<repo>/pull-requests`, with `fromRef`/`toRef` objects). Check the instance's REST documentation before calling it.

## azure-repos — MCP server, `az repos`, or REST

Use an Azure DevOps MCP server if one is configured. Otherwise use the Azure CLI:

```bash
az extension add --name azure-devops          # once
az devops configure --defaults organization=https://dev.azure.com/<org> project=<project>

az repos pr list --source-branch <branch> --status all --output json
az repos pr create --source-branch <branch> --target-branch <base> \
  --title "<title>" --description "$(cat pr-body.md)"
az repos pr update --id <number> --title "<title>" --description "$(cat pr-body.md)"
```

Authenticate with `az login`, or set `AZURE_DEVOPS_EXT_PAT` to a personal access token. States: `active`, `completed`, `abandoned`.

REST fallback: `POST https://dev.azure.com/<org>/<project>/_apis/git/repositories/<repo>/pullrequests?api-version=7.1` with `sourceRefName` and `targetRefName` as full refs (`refs/heads/<branch>`).

## State mapping

| Meaning | github / ghe | gitlab | bitbucket | azure-repos |
| ------- | ------------ | ------ | --------- | ----------- |
| Open — reuse and update | `OPEN` | `opened` | `OPEN` | `active` |
| Merged — new branch, new PR | `MERGED` | `merged` | `MERGED` | `completed` |
| Closed — new branch, new PR | `CLOSED` | `closed` | `DECLINED`, `SUPERSEDED` | `abandoned` |
