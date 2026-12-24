# Arc-NG

Free UI components and finished blocks for Angular apps. One command copies the source into your project, so you own it. Built with signals, Tailwind CSS 4 and [Spartan](https://www.spartan.ng).

See and try everything at **[arc-ng.pages.dev](https://arc-ng.pages.dev)**.

## Requirements

- **Angular 22+** (zoneless, standalone components, signals)
- **Node.js 22.22.3+ or 24.15+**
- **Tailwind CSS v4**

## Workspace Layout

```
projects/
  ui/          @arc-ng/ui        Design tokens & small UI primitives (MIT)
  blocks/      @arc-ng/blocks    App blocks, each tagged free | pro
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

## License

The components, free blocks, design tokens, CLI and MCP server are under the [MIT License](LICENSE). Use them in personal and commercial projects.

The website in `projects/docs` is not included. Pro blocks and templates have a separate paid licence, and their source code is not in this repository.
