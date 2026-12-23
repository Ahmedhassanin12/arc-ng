# Changelog

All notable changes to Arc-NG are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **AI blocks**: `prompt-input` and `message-list` (free), and `chat-panel`, `agent-steps`, `message-actions`, `usage-meter` and `suggested-prompts` (Pro).
- **Components**: `command`, `sonner` (toast), `slider`, `calendar`, `date-picker` and `input-group`.
- **CLI**: `arc-ng add` also installs single components, such as `arc-ng add dialog`, and `arc-ng list` shows them.
- **Website**: new home, catalogue, component, template, showcase, Pro and pricing pages, with search (Ctrl+K), a light, dark or system theme, and previews at desktop, tablet and phone width. Every component, block, template and guide also has a Markdown version, listed in `/llms.txt`.
- **Registry & CLI**: npm packages now have supported version ranges. `init`, `add` and `update` install within them and warn when an existing package is outside its range. The MCP `get_block` tool returns them as `npmPackages`.
- **CLI**: `arc-ng update [block...]` refreshes installed files you have not edited and lists edited ones that have a newer version. Supports `--dry-run` and `--overwrite`. Installed versions are recorded in `arc-ng.lock.json`.
- **`prompt-input`**: `tools` and `activeTools` for options such as web search. `PromptSubmission` has a new `toolIds` field.
- **`message-list`**: `reasoning` and `sources` on a message.
- **`usage-meter`** (Pro): `compact` shows a small ring that opens the details. **`suggested-prompts`** (Pro): a `chips` layout, and icons for prompts. **`message-actions`** (Pro): tooltips, and icons in the menu.
- **Website**: every component page shows each case on its own, 118 in all, with a preview and its code.
- **`arc-count-up`**: `fractionDigits` input for a fixed number of decimal places.

- **CLI**: `add` takes several names, `update` also takes component names, and `add --dry-run` shows what would change. `init --project <name>` chooses the application in a workspace with several.
- **`team-members`** and **`settings-sections`** (Pro): `inviting` and `inviteErrorMessage`, and `deleting` and `deleteErrorMessage` in settings, show progress and failures.

### Changed
- **AI blocks**: new look with larger message bubbles, a rounded composer and a clearer list of agent steps.
- **Website**: the library list is attached to the left edge and has a search field. On phones and tablets, "Browse library" opens the same list in a drawer. Code is shown in an editor window with line numbers and syntax colours.
- **Website**: the component and block pages are now galleries that show each item whole and in use, with category filters and the library list beside them. Item pages have previous and next buttons and one row of preview controls.
- **Design**: new visual identity. Surfaces are neutral grey, the accent is near-black (off-white in dark mode) and marks only what is current, red always means danger, and there are separate light and dark values for every colour. Type is Hanken Grotesk and JetBrains Mono; load the fonts yourself or the system font is used.
- **Tokens**: new chart colours in the order blue, teal, amber, magenta, olive and near-black. Added a neutral scale, `--primary-hover`, `--chart-6`, `--chart-past`, `--shadow-popover`, `--shadow-dialog`, `text-figure` and `text-display`. `--accent` is now a neutral highlight, and `--input` is a 3:1 outline for fields. `--outline` is a lighter one for buttons. `shadow-card`, `shadow-card-hover`, `ease-spring` and `arc-rise` are removed; use a border, `shadow-popover` or `shadow-dialog` instead.
- **`stats-overview`**: one divided panel instead of separate cards. It no longer installs `badge` or `card`.
- **`arc-count-up`**: shows its first value at once and animates only when the value changes. The default duration is 240ms.
- **`arc-sparkline`**: a neutral line with a coloured dot on the latest point. **`arc-metric-delta`**: an arrow and coloured text instead of a badge.
- **Buttons, checkboxes and menu items**: show the pointer cursor, and buttons no longer move when pressed.
- **`checkbox`**: a partly selected checkbox shows a dash instead of a tick.
- **CLI**: `login` saves the license key in your home folder instead of `.arc-ng.json`, which now holds only shared settings and can be committed. Keys saved by earlier versions keep working.
- **Packages**: the CLI, MCP server and blocks packages now include the MIT license. The UI, CLI and MCP packages also include Spartan's copyright notice for the `helm` components.
- **All blocks and primitives**: restyled to the new identity. Filtering, selecting and validating no longer move other content, status always has words, and entrance animations are gone.
- **`pricing-picker`**: one divided panel instead of separate cards, so it no longer installs `card`.
- **`activity-feed`**: now built on the `card`, `avatar` and `separator` primitives. "Load more activity" stays available when the selected category has no loaded events.

### Fixed
- **CLI**: `init` sets up the stylesheet named in `angular.json`. Sass and Less apps get their own `arc-ng.css`; before, their styles were never loaded. An existing Tailwind import is kept in any quote style, and the tokens come after it.
- **CLI**: unknown options stop the command instead of being ignored.
- **CLI and MCP server**: a license key only counts if it was sold for Arc-NG Pro. Until the product is set up, no key is accepted.
- **`arc-segmented`**: the highlight and arrow keys follow the reading direction in right-to-left layouts.
- **`file-upload`** (Pro): dropped files are checked against `accept` and `multiple`.
- **`team-members`** and **`settings-sections`** (Pro): the invite and delete dialogs wait for the result, and keep what was typed if it fails.
- **`kanban-board`** (Pro): the card you drag keeps its background, border and spacing.
- **`dropdown-menu`**: radio items are 44px high on touch screens, like the other items, and shortcuts keep their distance from the label.
- **`pricing-picker`**: prices with cents are shown in full instead of being rounded (`$9.99`, not `$10`).
- **Docs previews**: All 10 Pro blocks now use independently written demo-only previews, on block pages and inside templates. No Pro block source is compiled into the site, and the build fails if any reaches published files (`npm run check:pro-leaks`).
- **Docs loading**: Block pages download only the preview they show.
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
