# Changelog

All notable changes to Arc-NG are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Registry & CLI**: npm packages now have supported version ranges. `init`, `add` and `update` install within them and warn when an existing package is outside its range. The MCP `get_block` tool returns them as `npmPackages`.
- **CLI**: `arc-ng update [block...]` refreshes installed files you have not edited and lists edited ones that have a newer version. Supports `--dry-run` and `--overwrite`. Installed versions are recorded in `arc-ng.lock.json`.
- **`arc-count-up`**: `fractionDigits` input for a fixed number of decimal places.

### Changed
- **CLI**: `login` saves the license key in your home folder instead of `.arc-ng.json`, which now holds only shared settings and can be committed. Keys saved by earlier versions keep working.
- **Packages**: the CLI, MCP server and blocks packages now include the MIT license. The UI, CLI and MCP packages also include Spartan's copyright notice for the `helm` components.
- **`pricing-picker`**: now built on the `card` and `badge` primitives.
- **`activity-feed`**: now built on the `card`, `avatar` and `separator` primitives. "Load more activity" stays available when the selected category has no loaded events.

### Fixed
- **`pricing-picker`**: prices with cents are shown in full instead of being rounded (`$9.99`, not `$10`).
- **Docs previews**: All 10 Pro blocks now use independently written demo-only previews, on block pages and inside templates. No Pro block source is compiled into the site, and the build fails if any reaches published files (`npm run check:pro-leaks`).
- **Docs loading**: Block pages download only the preview they show.
- **Cards**: `shadow-card` and `shadow-card-hover` now replace the default `HlmCard` shadow instead of losing to it.
- **CLI**: `arc-ng add` no longer tries to install the non-existent `@spartan-ng/helm` package.
- **CLI**: `init` and `add` keep existing files that differ from the registry; pass `--overwrite` to replace them.
- **`arc-sparkline`**: empty and single-point data no longer break rendering.
- **`arc-segmented`**: stays keyboard reachable when no value is selected.
- **`arc-metric-delta`**: changes that round to 0% are shown as "No change".
- **Tokens**: light-mode `--success`, `--warning` and `--danger` meet WCAG AA on their soft backgrounds.

## [0.1.0] - 2026-12-21

### Added
- **Workspace & Libraries**: 7-project Angular 22 monorepo using native `@angular/build:library` (`@arc-ng/ui`, `@arc-ng/blocks`, `@arc-ng/templates`, `docs`, `@arc-ng/registry`, `arc-ng`, `arc-ng-mcp`).
- **Design System & spartan-ng Integration**: Tailwind CSS v4 semantic tokens (`projects/ui/src/styles/tokens.css`), MIT UI primitives (`arc-count-up`, `arc-segmented`, `arc-sparkline`), and 11 generated `@spartan-ng/brain` helm components exposed as secondary entry points (`@arc-ng/ui/*`).
- **16 Dashboard Blocks**: `stats-overview`, `data-table`, `area-chart-card`, `bar-chart-card`, `sidebar-nav`, `top-bar`, `activity-feed`, `multi-step-form`, `settings-sections`, `pricing-picker`, `empty-states`, `kanban-board`, `date-range-picker`, `file-upload`, `auth-screens`, and `team-members`.
- **3 Full-Page Templates**: SaaS Admin (`/templates/saas-admin`), Analytics (`/templates/analytics`), and CRM (`/templates/crm`) composed strictly from Arc-NG blocks.
- **Registry & CLI (`arc-ng`)**: Registry JSON builder emitting block metadata, extracted JSDoc `@example` and API specs, UI dependencies, tokens, and templates. CLI supports `init`, `list`, `login <license-key>`, and `add <block>` with Lemon Squeezy validation and automatic dependency installation.
- **MCP Server (`arc-ng-mcp`)**: 6 tools (`list_blocks`, `search_blocks`, `get_block`, `get_design_tokens`, `get_conventions`, `get_template`) and 2 resources (`arc-ng://conventions`, `arc-ng://tokens`).
- **Prerendered Docs & Landing Site**: Static SSG site with landing page (`/`), searchable block catalog (`/blocks`), interactive block detail pages with Preview/Code tabs and Pro gating (`/blocks/:slug`), full showcase (`/showcase`), and docs (`/docs`).
- **Launch Assets**: Playwright block recording script (`scripts/record-blocks.mjs`) and release automation script (`scripts/release.mjs`).
