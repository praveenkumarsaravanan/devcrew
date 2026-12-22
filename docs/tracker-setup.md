# Tracker Setup

DevCrew reads the task tracker from the `tracker` field in `.project-context.md`. Skills and prompts that touch tickets (`pull-request`, `branch-creation`, `/spec-to-issues`, Engineering Flow) use whichever integration is available for that tracker: an MCP server if one is configured, otherwise a CLI, otherwise they ask you for the ticket details.

| `tracker` | `tracker-project-key` | `tracker-repo` | Integration |
|-----------|-----------------------|----------------|-------------|
| `github-issues` | — | `<org>/<repo>` | `gh` CLI or GitHub MCP server |
| `jira` | Jira project key, e.g. `PROJ` | — | Atlassian MCP server |
| `linear` | Linear team key, e.g. `ENG` | — | Linear MCP server (optional) or the Linear API |
| `azure-devops` | Azure DevOps project name | — | `az boards` CLI or Azure DevOps MCP server (optional) |
| `none` | — | — | Tasks are written as Markdown checklists |

MCP servers are optional everywhere. Without one, DevCrew still works — it asks for the ticket summary and acceptance criteria instead of fetching them.

Never commit tokens. Keep them in environment variables or your MCP client's credential store.

## GitHub Issues

- CLI: `gh auth login` (add `--hostname <git-host>` for GitHub Enterprise). `gh issue view <number>` and `gh issue create` then work in the repository.
- MCP: the GitHub MCP server, with a token in `GITHUB_TOKEN`.

## Jira

- MCP: the Atlassian MCP server. Authorize it once in your IDE; it covers Jira and Confluence.
- Set `tracker-project-key` so tickets resolve without asking (`PROJ-123`).

## Linear

Linear has no first-party CLI, so the choice is MCP or the API.

- **MCP (optional, recommended):** add Linear's hosted MCP server to your IDE's MCP configuration and authorize it in the browser when prompted. Example `.mcp.json` entry:

  ```json
  {
    "mcpServers": {
      "linear": {
        "command": "npx",
        "args": ["-y", "mcp-remote", "https://mcp.linear.app/mcp"]
      }
    }
  }
  ```

  IDEs that support remote MCP servers natively can use the URL directly. Check [Linear's MCP documentation](https://linear.app/docs/mcp) for the current endpoint.
- **API (no MCP):** create a personal API key in Linear (Settings → Security & access), export it as `LINEAR_API_KEY`, and query the GraphQL API at `https://api.linear.app/graphql`.
- Set `tracker-project-key` to the team key — the prefix of your issue identifiers (`ENG` in `ENG-123`). Branch names and commit messages use the full identifier.

## Azure DevOps (Azure Boards)

- **CLI:** install the Azure CLI, then:

  ```bash
  az extension add --name azure-devops
  az login                                   # or: export AZURE_DEVOPS_EXT_PAT=<personal-access-token>
  az devops configure --defaults organization=https://dev.azure.com/<org> project=<project>

  az boards work-item show --id <id>
  az boards work-item create --type "User Story" --title "<title>"
  ```

- **MCP (optional):** Microsoft publishes an Azure DevOps MCP server. Example `.mcp.json` entry:

  ```json
  {
    "mcpServers": {
      "azure-devops": {
        "command": "npx",
        "args": ["-y", "@azure-devops/mcp", "<org>"]
      }
    }
  }
  ```

  See the [server's repository](https://github.com/microsoft/azure-devops-mcp) for authentication and current options.
- Set `tracker-project-key` to the Azure DevOps project name. Work items are referenced by numeric ID; Azure Repos links a commit or PR to a work item when the message contains `#<id>` (for example `AB#123` from GitHub, `#123` inside Azure Repos).
- Azure Boards is independent of where the code lives: `tracker: azure-devops` works with any `git-platform`.

## See Also

- [`pull-request` platform commands](../.apm/skills/pull-request/references/platform-commands.md) — PR/MR commands per git platform, including Azure Repos
