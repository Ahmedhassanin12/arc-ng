# AI docs
> Let your coding agent find, read and install Arc-NG blocks, with the design rules it needs to use them well.

## Connect the MCP server
The server runs on your computer through `npx`, and works without an account. The Pro key is optional.

### Claude Code
```bash
claude mcp add arc-ng -- npx -y arc-ng-mcp
```

With a Pro licence key:

```bash
claude mcp add arc-ng -e ARC_NG_LICENSE_KEY=YOUR_KEY -- npx -y arc-ng-mcp
```

### Cursor
Add this to `.cursor/mcp.json`. Leave out `env` if you do not have a key.

```json
{
  "mcpServers": {
    "arc-ng": {
      "command": "npx",
      "args": ["-y", "arc-ng-mcp"],
      "env": { "ARC_NG_LICENSE_KEY": "YOUR_KEY" }
    }
  }
}
```

### VS Code
Add this to `.vscode/mcp.json`. Leave out `env` if you do not have a key.

```json
{
  "servers": {
    "arc-ng": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "arc-ng-mcp"],
      "env": { "ARC_NG_LICENSE_KEY": "YOUR_KEY" }
    }
  }
}
```

## What your agent can do
| Tool | What it does |
|---|---|
| `list_blocks` | Lists the blocks, by category or by free and Pro |
| `search_blocks` | Finds the blocks that fit a description |
| `get_block` | Reads a block's code, example, inputs and outputs. Pro blocks need a key |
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
