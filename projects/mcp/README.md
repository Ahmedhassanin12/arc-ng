# Arc-NG MCP Server (`arc-ng-mcp`)

Model Context Protocol server for Arc-NG. Lets AI coding agents discover, inspect, and install Arc-NG components and app blocks following our design tokens and Angular 22 conventions.

Set it up with the [guide for AI agents](https://arc-ng.pages.dev/docs/ai/).

## Tools

| Tool | Description |
|---|---|
| `list_blocks({ kind?, category?, tier? })` | List all blocks and components with tier (`free` / `pro`), category, and one-line descriptions. |
| `search_blocks({ query })` | Rank the blocks and components that fit a description. Knows other names, such as "modal" for `dialog`. |
| `get_block({ name })` | Source, inputs and outputs, dependencies and install command of a block or component. |
| `get_design_tokens()` | Token utility reference table, rules, and CSS custom properties. |
| `get_conventions()` | How to add Arc-NG and write screens that match it: [guide.md](./guide.md). |
| `get_template({ name })` | Blocks and wiring for `saas-admin`, `analytics`, or `crm`. |

## Resources

- `arc-ng://conventions` — `guide.md` (markdown)
- `arc-ng://tokens` — `tokens.css` (CSS)

## Setup

### Claude Code

```bash
claude mcp add arc-ng -- npx -y arc-ng-mcp
```

### Cursor (`.cursor/mcp.json`)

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

### VS Code (`.vscode/mcp.json`)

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

Pro blocks are listed, but they are not on sale yet.

## Settings

All optional, as environment variables:

| Variable | Description |
|---|---|
| `ARC_NG_REGISTRY` | Folder to read blocks and components from, instead of the copy in this package. |
| `ARC_NG_PRIVATE_REGISTRY` | Folder with Pro blocks. |
| `ARC_NG_LICENSE_KEY` | Key for Pro blocks. No key is accepted until Pro is on sale. |

## License

This package, including the free blocks and UI files it returns, is [MIT licensed](./LICENSE). Pro blocks and templates are not part of this package and are covered by the separate Pro license. The `helm` UI files come from Spartan; see [third-party notices](./THIRD_PARTY_NOTICES.md).
