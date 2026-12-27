# AI docs
> Let your coding agent find, read and install reusable Arc-NG blocks with the design rules it needs to stay consistent.

## Why pair Arc-NG with AI coding agents
AI tools can generate Angular templates quickly, but regenerating similar screens from scratch often produces drifting spacing, inconsistent states, missing keyboard handling, and fragile dark mode or RTL support.

With Arc-NG and its MCP server, your agent works from a shared foundation instead of inventing one-off markup every time:

- Reusable Angular 22 standalone, signal-based components and blocks with predictable APIs.
- Shared Tailwind CSS 4 design tokens and documented rules (`AGENTS.md`) read directly by the agent.
- Copy-paste source code you own inside your repository, backed by examples and documentation.

Today, the MCP server returns source for all 8 MIT-licensed free blocks and metadata for planned Pro blocks and templates. Single-component lookup and Pro delivery are planned next.

## Connect the MCP server
The server runs on your computer through `npx`, and works without an account. Arc-NG Pro is currently in development and not on sale yet, so there is no key to set.

### Claude Code
```bash
claude mcp add arc-ng -- npx -y arc-ng-mcp
```

### Cursor
Add this to `.cursor/mcp.json`.

```json
{
  "mcpServers": {
    "arc-ng": {
      "command": "npx",
      "args": ["-y", "arc-ng-mcp"]
    }
  }
}
```

### VS Code
Add this to `.vscode/mcp.json`.

```json
{
  "servers": {
    "arc-ng": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "arc-ng-mcp"]
    }
  }
}
```

## What your agent can do
| Tool | What it does |
|---|---|
| `list_blocks` | Lists the blocks, by category or by free and Pro |
| `search_blocks` | Finds the blocks that fit a description |
| `get_block` | Reads a free block's code, example, inputs and outputs |
| `get_design_tokens` | Reads the colours, sizes and rules for using them |
| `get_conventions` | Reads the coding and design rules |
| `get_template` | Shows which blocks a template uses and how they connect |

## What to ask for
Describe the screen, not the component. For example:

- Add a revenue overview to the dashboard with 7, 30 and 90 day periods.
- Replace our sidebar with the Arc-NG one and keep the same links.
- Build an empty state for the invoices page that offers to create one.

## Documentation as Markdown
Every component, block, template and guide has a plain Markdown version. Add `.md` to its address, for example [/components/dialog.md](/components/dialog.md). The full list is in [/llms.txt](/llms.txt).
