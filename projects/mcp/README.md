# Arc-NG MCP Server (`arc-ng-mcp`)

Model Context Protocol server for Arc-NG. Lets AI coding agents discover, inspect, and install Arc-NG dashboard blocks following our design tokens and Angular 22 conventions.

## Tools

| Tool | Description |
|---|---|
| `list_blocks({ category?, tier? })` | List all 16 blocks with tier (`free` / `pro`), category, and one-line descriptions. |
| `search_blocks({ query })` | Rank best-matching blocks for a natural-language UI description. |
| `get_block({ name })` | Full block source, `@example`, inputs/models/outputs API, and transitive UI files. Pro blocks require `ARC_NG_LICENSE_KEY`. |
| `get_design_tokens()` | Token utility reference table, rules, and CSS custom properties. |
| `get_conventions()` | Contents of `AGENTS.md`. |
| `get_template({ name })` | Blocks and wiring for `saas-admin`, `analytics`, or `crm` (full source requires `ARC_NG_LICENSE_KEY`). |

## Resources

- `arc-ng://conventions` — `AGENTS.md` (markdown)
- `arc-ng://tokens` — `tokens.css` (CSS)

## Setup

### Claude Code

```bash
# Free blocks
claude mcp add arc-ng -- npx -y arc-ng-mcp

# With Pro license key
claude mcp add arc-ng -e ARC_NG_LICENSE_KEY=YOUR_KEY -- npx -y arc-ng-mcp
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "arc-ng": {
      "command": "npx",
      "args": ["-y", "arc-ng-mcp"],
      "env": {
        "ARC_NG_LICENSE_KEY": "YOUR_KEY_OPTIONAL"
      }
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
      "args": ["-y", "arc-ng-mcp"],
      "env": {
        "ARC_NG_LICENSE_KEY": "YOUR_KEY_OPTIONAL"
      }
    }
  }
}
```

## License

This package, including the free blocks and UI files it returns, is [MIT licensed](./LICENSE). Pro blocks and templates are not part of this package and are covered by the separate Pro license. The `helm` UI files come from Spartan; see [third-party notices](./THIRD_PARTY_NOTICES.md).
