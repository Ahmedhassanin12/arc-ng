# Arc-NG CLI (`arc-ng`)

Adds free UI components and finished app blocks to your Angular 22 project. The source is copied into your app, so you can read it and change anything. Built with signals and Tailwind CSS 4, on top of [Spartan](https://www.spartan.ng).

See and try everything at **[arc-ng.pages.dev](https://arc-ng.pages.dev)**.

## Requirements

- **Angular 22+** (standalone, zoneless, signals)
- **Tailwind CSS v4**
- **Node.js 22.22.3 or later**, as Angular 22 needs

## Commands

```bash
# Initialize design tokens and Tailwind CSS v4 setup in your Angular app
npx arc-ng init

# List all blocks and components
npx arc-ng list

# Install a Free MIT block and its transitive UI dependencies
npx arc-ng add stats-overview

# Install one component, or several at once
npx arc-ng add dialog
npx arc-ng add dialog tooltip stats-overview

# Update installed blocks and UI files to the latest version
npx arc-ng@latest update
```

### What `init` changes

`init` adds Tailwind and the design tokens to the global CSS file listed in `angular.json`. Tailwind 4 doesn't work inside Sass or Less, so those apps get a separate `arc-ng.css`, which `init` adds to `angular.json`. In a workspace with several applications, choose one with `--project <name>`.

### Your edits are safe

The design uses [Hanken Grotesk](https://fontsource.org/fonts/hanken-grotesk) and [JetBrains Mono](https://fontsource.org/fonts/jetbrains-mono). The CLI does not install them. To use them, run `npm install @fontsource-variable/hanken-grotesk @fontsource-variable/jetbrains-mono` and import both packages in your global stylesheet. Without them, the system font is used.

`init` and `add` never replace an existing file that differs from the registry. Those files are kept and listed in the output. Pass `--overwrite` to replace them:

```bash
npx arc-ng add stats-overview --overwrite
```

### Updating

`npx arc-ng@latest update` refreshes every installed file you have not edited, adds files that newer versions need, and lists edited files that have a newer version without touching them. Use `@latest`, because each CLI release contains its own copy of the blocks.

- `arc-ng update stats-overview` updates one block and the UI files it uses. Component names work too.
- `--dry-run` shows what would change. It also works with `add`.
- `--overwrite` also replaces the listed files, losing your edits in them. To take the new version of a single file, delete it and run `update` again.

`init`, `add` and `update` record what they installed in `arc-ng.lock.json`. Commit it, so your team gets the same result.

### npm packages

Missing packages are installed at the versions Arc-NG supports. Packages you already have are never changed; if one is outside the supported range, the CLI tells you.

## Free vs Pro Registry

- **Free blocks & UI primitives (MIT):** Bundled with this package so `init`, `list`, and `add <free-block>` work offline out of the box.
- **Pro blocks:** Not on sale yet, and never part of this package. `arc-ng list` marks them, so you know what is planned.

### Shared settings

`.arc-ng.json` holds settings such as `uiDir`. Commit it, so your whole team installs to the same place.

## License

This package, including the free blocks and UI files it installs, is [MIT licensed](./LICENSE). Pro blocks and templates are not part of this package and are covered by the separate Pro license. The `helm` UI files come from Spartan; see [third-party notices](./THIRD_PARTY_NOTICES.md).
