# Arc-NG

Premium, motion-polished dashboard block library for Angular, built on design tokens and `@spartan-ng/brain`.

## Requirements

- **Angular 22+** (zoneless, standalone components, signals)
- **Node.js 22.22.3+ or 24.15+**
- **Tailwind CSS v4**

## Workspace Layout

```
projects/
  ui/          @arc-ng/ui        Design tokens & small UI primitives (MIT)
  blocks/      @arc-ng/blocks    Dashboard blocks, each tagged free | pro
  templates/   @arc-ng/templates Full pages composed from blocks
  docs/        docs              Demo & documentation app
  registry/    @arc-ng/registry  Registry JSON builder (Node/TS)
  cli/         arc-ng            CLI (`npx arc-ng init`, `add <block>`, `update`)
  mcp/         arc-ng-mcp        MCP server for AI coding agents
```

## Commands

```bash
# Build all 7 projects in dependency order
npm run build

# Build individual targets
npm run build:ui
npm run build:blocks
npm run build:templates
npm run build:docs
npm run build:tools

# Serve the docs/demo app (http://localhost:4200)
npm start

# Run all tests (needs a build first)
npm test

# Install every free block into a new Angular app with the packed CLI (needs a build first)
npm run test:install
```
