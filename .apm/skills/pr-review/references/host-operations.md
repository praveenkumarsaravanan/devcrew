# Host Operations

How `pr-review` reads and writes pull requests on each git host. Pick the section for the project's `git-platform` (from `.project-context.md`, or detected from the PR URL). Placeholders: `<git-host>`, `<org>`, `<repo>`, `<n>` (PR or MR number), `<sha>`, `<source>` and `<target>` (branch names).

**Rules that apply to every host**

- Read operations are free to run. Every write operation (comment, approve, request changes, merge) runs only after the human's explicit word for that PR (R1, R2).
- Tool, flag and endpoint names change between versions. If a command below is rejected, check `--help` or the host's API reference; do not guess a different name and retry blindly.
- Tokens live in the CLI's own login store or in environment variables. Never write one into a file, a note or a comment (R10).
- Long comment bodies go through a file (`--body-file`, `--data @file`), not an inline shell string.
- Keep the id or link the host returns when a comment is posted and store it in the review record as `posted_ref`. To correct what you posted, update that comment ("Update a comment" in each table) instead of posting a second one.

## Capability Summary

| Operation | GitHub / GHE | GitLab | Bitbucket Cloud | Azure Repos |
|-----------|--------------|--------|-----------------|-------------|
| Read PR, comments, checks | `gh` | `glab` | REST or MCP | `az repos` + REST |
| General comment | yes | yes | yes | yes (thread) |
| Update a comment | yes | yes | yes | yes |
| Mention syntax | `@<login>` | `@<username>` | `@{<account-id>}` | `@<` identity id `>` |
| Approve | yes | yes | yes | vote `approve` |
| Request changes | yes | version dependent | yes | vote `wait-for-author` or `reject` |
| Merge | yes | yes | yes | complete the PR |
| PR head ref for `git fetch` | `refs/pull/<n>/head` | `refs/merge-requests/<n>/head` | `refs/heads/<source>` | `refs/heads/<source>` |

When a host has no "request changes" state, post the blockers comment and leave the PR unapproved; say so when reporting back.

## GitHub and GitHub Enterprise (`gh`)

**Optional setup.** Install the GitHub CLI and run `gh auth login`. For GitHub Enterprise: `gh auth login --hostname <git-host>`, then pass `--repo <git-host>/<org>/<repo>` or set `GH_HOST=<git-host>`. A GitHub MCP server (DevCrew ships one in `.mcp.json`; set its API URL for Enterprise) can replace the CLI for the same operations.

| Operation | Command |
|-----------|---------|
| Read PR | `gh pr view <n> --repo <org>/<repo> --json number,title,body,author,state,isDraft,headRefName,headRefOid,baseRefName,isCrossRepository,mergeable,mergeStateStatus,reviewDecision,closingIssuesReferences,url` |
| Comments and reviews | `gh pr view <n> --repo <org>/<repo> --json comments,reviews` |
| Inline review comments | `gh api repos/<org>/<repo>/pulls/<n>/comments --paginate` |
| Checks | `gh pr checks <n> --repo <org>/<repo>` |
| Changed files (cross-check only) | `gh pr view <n> --repo <org>/<repo> --json files` |
| Comment | `gh pr comment <n> --repo <org>/<repo> --body-file <file>` (prints the comment URL; keep it as `posted_ref`) |
| Update a comment | `gh api --method PATCH repos/<org>/<repo>/issues/comments/<comment-id> -F body=@<file>` (the id is the number at the end of the comment URL) |
| Approve | `gh pr review <n> --repo <org>/<repo> --approve --body-file <file>` |
| Request changes | `gh pr review <n> --repo <org>/<repo> --request-changes --body-file <file>` |
| Merge | `gh pr merge <n> --repo <org>/<repo> --merge --match-head-commit <sha>` (`--squash` or `--rebase` per the repo's convention; `--delete-branch` when the repo deletes merged branches) |

- Mention: `@<login>` (from `author.login`).
- `--match-head-commit` refuses the merge if the PR moved after the review. Use it.
- A request-changes review can carry the blockers as its body, so one call covers the comment and the state.
- You cannot approve or request changes on your own PR; the host rejects it.

## GitLab (`glab`)

**Optional setup.** Install the GitLab CLI and run `glab auth login` (self-managed: `glab auth login --hostname <git-host>`). A GitLab MCP server or the REST API (`https://<git-host>/api/v4`, header `PRIVATE-TOKEN: $GITLAB_TOKEN`) are alternatives. In REST paths the project is its numeric id or URL-encoded path (`<org>%2F<repo>`).

| Operation | Command |
|-----------|---------|
| Read MR | `glab mr view <n> --repo <org>/<repo> --output json` |
| Comments and threads | `glab api "projects/<org>%2F<repo>/merge_requests/<n>/discussions" --paginate` |
| Approvals | `glab api "projects/<org>%2F<repo>/merge_requests/<n>/approvals"` |
| Pipelines | `glab api "projects/<org>%2F<repo>/merge_requests/<n>/pipelines"` |
| Comment | `glab mr note <n> --repo <org>/<repo> --message "$(cat <file>)"` |
| Update a comment | `glab api --method PUT "projects/<org>%2F<repo>/merge_requests/<n>/notes/<note-id>" -F body=@<file>` |
| Approve | `glab mr approve <n> --repo <org>/<repo>` |
| Withdraw an approval | `glab mr revoke <n> --repo <org>/<repo>` |
| Merge | `glab mr merge <n> --repo <org>/<repo> --sha <sha> --yes` (`--squash`, `--remove-source-branch` per the repo's convention) |

- Mention: `@<username>` (from `author.username`).
- Request changes: recent GitLab versions have a "Request changes" review state, set from the review UI or with the `/request_changes` quick action in a comment. Check that the instance supports it before relying on it; otherwise post the blockers and leave the MR unapproved. Put the quick action on its own line; when the comment carries the stamp, put it above the stamp line, so the stamp stays the comment's last line.
- `--sha` makes the merge fail if the MR head moved after the review.
- MR numbers are the per-project `iid`, the number in the MR URL.

## Bitbucket Cloud (REST or MCP)

**Optional setup.** Bitbucket has no first-party CLI. Use one of:

- **REST API** at `https://api.bitbucket.org/2.0` with an API token or access token held in an environment variable (for example `curl -u "$BITBUCKET_USER:$BITBUCKET_TOKEN"` or `-H "Authorization: Bearer $BITBUCKET_TOKEN"`). The token needs pull request read scope to review and write scope to act.
- **An MCP server** that exposes Bitbucket pull request operations (for example an Atlassian MCP server, if your plan and server version include Bitbucket). Operation and input names differ between servers: list or discover them first, and load a tool's schema before the first call.

Base path below: `/repositories/<org>/<repo>/pullrequests/<n>` (`<org>` is the workspace).

| Operation | Request |
|-----------|---------|
| Read PR | `GET <base>` → `title`, `description`, `state`, `draft`, `author.display_name`, `author.account_id`, `source.branch.name`, `source.commit.hash`, `destination.branch.name`, `participants` |
| Comments | `GET <base>/comments` (paginated with `next`; inline comments carry `inline.path`) |
| Checks | `GET <base>/statuses` (build statuses); approvals and change requests are in `participants` |
| Changed files (cross-check only) | `GET <base>/diffstat` |
| Comment | `POST <base>/comments` with `{"content":{"raw":"<markdown>"}}`; reply: add `"parent":{"id":<comment-id>}`; inline: add `"inline":{"path":"<path>","to":<line>}` |
| Update a comment | `PUT <base>/comments/<comment-id>` with `{"content":{"raw":"<markdown>"}}` (the id is in the response to the post) |
| Approve | `POST <base>/approve` (`DELETE` withdraws) |
| Request changes | `POST <base>/request-changes` (`DELETE` withdraws) |
| Merge | `POST <base>/merge` with `{"merge_strategy":"merge_commit","close_source_branch":true}` (`squash` or `fast_forward` per the repo's convention) |

- Mention: `@{<account-id>}` in the raw content, using `author.account_id`. It renders as the author's name.
- There is no PR head ref to fetch. Fetch the source branch by name; for a PR from a fork, fetch it from the fork's clone URL (`source.repository`).
- Before merging, read the PR again and compare `source.commit.hash` with the commit you reviewed.
- Bitbucket Data Center uses a different API (`/rest/api/latest/projects/<project>/repos/<repo>/pull-requests/<n>`) and `@<username>` mentions. Check your version's API reference.

## Azure Repos (`az` + REST)

**Optional setup.** Install the Azure CLI with the `azure-devops` extension and sign in (`az devops login`, or `AZURE_DEVOPS_EXT_PAT` in the environment). Set defaults with `az devops configure --defaults organization=https://dev.azure.com/<org> project=<project>`.

| Operation | Command |
|-----------|---------|
| Read PR | `az repos pr show --id <n>` |
| Policies and checks | `az repos pr policy list --id <n>` |
| Comments | `GET https://dev.azure.com/<org>/<project>/_apis/git/repositories/<repo>/pullRequests/<n>/threads?api-version=7.1` |
| Comment | `POST` to the same `threads` URL with `{"comments":[{"parentCommentId":0,"content":"<markdown>","commentType":1}],"status":1}` |
| Update a comment | `PATCH` `.../pullRequests/<n>/threads/<thread-id>/comments/<comment-id>?api-version=7.1` with `{"content":"<markdown>"}` |
| Approve | `az repos pr set-vote --id <n> --vote approve` |
| Request changes | `az repos pr set-vote --id <n> --vote wait-for-author` (`reject` for a hard block) |
| Merge | `az repos pr update --id <n> --status completed` (`--squash`, `--delete-source-branch` per the repo's convention) |

- Mention: `@<`, the author's identity id from the PR (`createdBy.id`), then `>`. The angle brackets are literal here, not a placeholder; it renders as the display name.

## The Temp-Clone Recipe (Every Host)

Review the code from a throwaway bare repository, so the target branch and the PR head are exactly what the host has now (R11) and no working checkout is touched.

```sh
REMOTE=<clone URL of the repo>        # the URL the project's own remote uses
TARGET=<target>                       # the branch the PR merges into
PR_REF=<PR head ref>                  # from the capability summary table

T=$(mktemp -d) && cd "$T" && git init -q --bare .
# Optional speed-up when a local clone exists (its object store only, never its working files):
#   echo "<path to local clone>/.git/objects" > objects/info/alternates
git fetch -q "$REMOTE" "refs/heads/${TARGET}:refs/r/target" "${PR_REF}:refs/r/pr"

git ls-remote "$REMOTE" "refs/heads/${TARGET}" "${PR_REF}"     # confirm: must equal the two lines below
git rev-parse refs/r/target refs/r/pr
git rev-list --left-right --count refs/r/target...refs/r/pr    # behind / ahead
git merge-tree --write-tree refs/r/target refs/r/pr >/dev/null && echo CLEAN   # git 2.38 or later

git log --format='%h %s' refs/r/target..refs/r/pr
git diff --stat refs/r/target...refs/r/pr
git diff refs/r/target...refs/r/pr -- <paths>                  # read in full, never through head
git show "refs/r/pr:<path>"                                    # a whole file at the PR head
git show "refs/r/target:CONTRIBUTING.md"                       # the repo's rules at the target head
git grep -n '<pattern>' refs/r/pr -- '<glob>'

cd / && rm -rf "$T"
```

Notes:

- The PR head commit from the host's API and `refs/r/pr` must match. If they differ, the PR moved: fetch again.
- For a large diff, read it per file or per directory (`-- <paths>`) so no tool output is cut. Count the files in `--stat` and tick each one off.
- Shell pitfalls: write a variable before a colon as `${VAR}:` (zsh reads `$VAR:r` as a modifier); quote globs (`'*.ts'`); check each step's output instead of relying on `set -e` in a one-liner.
- A pair of PRs in two repos needs two temp folders.
