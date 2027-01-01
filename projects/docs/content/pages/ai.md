# AI docs
> Let your coding agent find, read and install Arc-NG components and blocks with the design rules it needs to stay consistent.

## Why pair Arc-NG with AI coding agents
AI tools can generate Angular templates quickly, but regenerating similar screens from scratch often produces drifting spacing, inconsistent states, missing keyboard handling, and fragile dark mode or RTL support.

With Arc-NG and its MCP server, your agent works from a shared foundation instead of inventing one-off markup every time:

- Reusable Angular 22 standalone, signal-based components and blocks with predictable APIs.
- Shared Tailwind CSS 4 design tokens and a short guide that the agent reads by itself.
- Copy-paste source code you own inside your repository, backed by examples and documentation.

The MCP server returns the source of all 47 components and 13 free blocks, which are MIT-licensed, and descriptions of the planned Pro blocks and templates.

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
| `list_blocks` | Lists blocks and components, by kind, category, or free and Pro |
| `search_blocks` | Finds the blocks and components that fit a description |
| `get_block` | Reads the code, inputs and outputs of a component or free block |
| `get_design_tokens` | Reads the colours, sizes and rules for using them |
| `get_conventions` | Reads the guide: how to add Arc-NG, and the coding and design rules |
| `get_template` | Shows which blocks a template uses and how they connect |

## What to ask for
Describe the screen, not the component. For example:

- Add a revenue overview to the dashboard with 7, 30 and 90 day periods.
- Replace our sidebar with the Arc-NG one and keep the same links.
- Build an empty state for the invoices page that offers to create one.
- Ask for confirmation in a dialog before a project is deleted.

## Documentation as Markdown
Every component, block, template and guide has a plain Markdown version. Add `.md` to its address, for example [/components/dialog.md](/components/dialog.md). The full list is in [/llms.txt](/llms.txt).
