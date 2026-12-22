# Arc-NG CLI (`arc-ng`)

Command-line installer for **Arc-NG** — motion-polished Angular 22 dashboard blocks built on signals, Tailwind CSS v4 design tokens, and `@spartan-ng/brain`.

## Requirements

- **Angular 22+** (standalone, zoneless, signals)
- **Tailwind CSS v4**
- **Node.js 20+**

## Commands

```bash
# Initialize design tokens and Tailwind CSS v4 setup in your Angular app
npx arc-ng init

# List all available blocks (Free MIT and Pro)
npx arc-ng list

# Install a Free MIT block and its transitive UI dependencies
npx arc-ng add stats-overview

# Save a Pro license key locally in .arc-ng.json (automatically added to .gitignore)
npx arc-ng login <license-key>
```

### Your edits are safe

`init` and `add` never replace an existing file that differs from the registry. Those files are kept and listed in the output. Pass `--overwrite` to replace them:

```bash
npx arc-ng add stats-overview --overwrite
```

## Free vs Pro Registry

- **Free blocks & UI primitives (MIT):** Bundled with this package so `init`, `list`, and `add <free-block>` work offline out of the box.
- **Pro blocks:** Never bundled in the public package. Pro installation requires a valid Lemon Squeezy license key and access to the private Pro registry (hosted License API arrives in Stage 5).
