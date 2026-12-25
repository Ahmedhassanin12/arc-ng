# Arc-NG

Free UI components and finished blocks for Angular apps. One command copies the source into your project, so you own it. Built with signals, Tailwind CSS 4 and [Spartan](https://www.spartan.ng).

**[See and try everything at arc-ng.pages.dev](https://arc-ng.pages.dev)**

<a href="https://arc-ng.pages.dev"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/components-dark.webp"><img src=".github/readme/components-light.webp" alt="A calendar, a trip form and a packing list, made from Arc-NG components" width="100%"></picture></a>

## Start

```bash
npx arc-ng init
npx arc-ng add sidebar-nav
```

The first command adds the design tokens to your app. The second one copies a block, with the components it uses. It works in an app you already have, and `init` and `add` never replace a file you changed. More in the [installation guide](https://arc-ng.pages.dev/docs/) and the [guide to the CLI](projects/cli/README.md).

You need Angular 22 or later, Tailwind CSS 4, and Node.js 22.22.3 or later (24.15 or later for Node.js 24).

## Free blocks

Finished parts of an app that work with your own data. Each picture opens a page where you can try the block and read its code.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://arc-ng.pages.dev/blocks/sidebar-nav/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/sidebar-nav-dark.webp"><img src=".github/readme/sidebar-nav-light.webp" alt="Side menu of an app with groups of pages and a badge" width="100%"></picture></a><br>
      <b><a href="https://arc-ng.pages.dev/blocks/sidebar-nav/">Sidebar</a></b><br>
      Folds to icons, and becomes a drawer on phones
    </td>
    <td width="50%" valign="top">
      <a href="https://arc-ng.pages.dev/blocks/stats-overview/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/stats-overview-dark.webp"><img src=".github/readme/stats-overview-light.webp" alt="Panel of four key figures with small line charts" width="100%"></picture></a><br>
      <b><a href="https://arc-ng.pages.dev/blocks/stats-overview/">Stats overview</a></b><br>
      Key figures with their change and trend
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://arc-ng.pages.dev/blocks/message-list/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/message-list-dark.webp"><img src=".github/readme/message-list-light.webp" alt="Conversation with an AI assistant that names its sources" width="100%"></picture></a><br>
      <b><a href="https://arc-ng.pages.dev/blocks/message-list/">AI message list</a></b><br>
      Follows new text, and stays put when you scroll up
    </td>
    <td width="50%" valign="top">
      <a href="https://arc-ng.pages.dev/blocks/prompt-input/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/prompt-input-dark.webp"><img src=".github/readme/prompt-input-light.webp" alt="Text field for an AI assistant with an attached file" width="100%"></picture></a><br>
      <b><a href="https://arc-ng.pages.dev/blocks/prompt-input/">AI prompt input</a></b><br>
      Files, tools, a model picker and one send button
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://arc-ng.pages.dev/blocks/pricing-picker/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/pricing-picker-dark.webp"><img src=".github/readme/pricing-picker-light.webp" alt="Three plans side by side with prices and features" width="100%"></picture></a><br>
      <b><a href="https://arc-ng.pages.dev/blocks/pricing-picker/">Pricing plans</a></b><br>
      Monthly and annual prices, with one plan recommended
    </td>
    <td width="50%" valign="top">
      <a href="https://arc-ng.pages.dev/blocks/auth-screens/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/auth-screens-dark.webp"><img src=".github/readme/auth-screens-light.webp" alt="Sign-in card with an email and a password field" width="100%"></picture></a><br>
      <b><a href="https://arc-ng.pages.dev/blocks/auth-screens/">Sign-in screens</a></b><br>
      Sign in, sign up and reset the password
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://arc-ng.pages.dev/blocks/activity-feed/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/activity-feed-dark.webp"><img src=".github/readme/activity-feed-light.webp" alt="List of recent events with filters" width="100%"></picture></a><br>
      <b><a href="https://arc-ng.pages.dev/blocks/activity-feed/">Activity feed</a></b><br>
      What happened, who did it and when
    </td>
    <td width="50%" valign="top">
      <a href="https://arc-ng.pages.dev/blocks/empty-states/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/empty-states-dark.webp"><img src=".github/readme/empty-states-light.webp" alt="Four messages, each with an icon and most with a button" width="100%"></picture></a><br>
      <b><a href="https://arc-ng.pages.dev/blocks/empty-states/">Empty states</a></b><br>
      Six messages for when there is nothing to show
    </td>
  </tr>
</table>

## Free components

[Avatar](https://arc-ng.pages.dev/components/avatar/),
[Badge](https://arc-ng.pages.dev/components/badge/),
[Button](https://arc-ng.pages.dev/components/button/),
[Calendar](https://arc-ng.pages.dev/components/calendar/),
[Card](https://arc-ng.pages.dev/components/card/),
[Checkbox](https://arc-ng.pages.dev/components/checkbox/),
[Command](https://arc-ng.pages.dev/components/command/),
[Copy button](https://arc-ng.pages.dev/components/copy-button/),
[Count up](https://arc-ng.pages.dev/components/count-up/),
[Date picker](https://arc-ng.pages.dev/components/date-picker/),
[Dialog](https://arc-ng.pages.dev/components/dialog/),
[Dropdown menu](https://arc-ng.pages.dev/components/dropdown-menu/),
[Input](https://arc-ng.pages.dev/components/input/),
[Input group](https://arc-ng.pages.dev/components/input-group/),
[Label](https://arc-ng.pages.dev/components/label/),
[Metric delta](https://arc-ng.pages.dev/components/metric-delta/),
[Popover](https://arc-ng.pages.dev/components/popover/),
[Segmented](https://arc-ng.pages.dev/components/segmented/),
[Select](https://arc-ng.pages.dev/components/select/),
[Separator](https://arc-ng.pages.dev/components/separator/),
[Skeleton](https://arc-ng.pages.dev/components/skeleton/),
[Slider](https://arc-ng.pages.dev/components/slider/),
[Sonner](https://arc-ng.pages.dev/components/sonner/),
[Sparkline](https://arc-ng.pages.dev/components/sparkline/),
[Switch](https://arc-ng.pages.dev/components/switch/),
[Tabs](https://arc-ng.pages.dev/components/tabs/),
[Textarea](https://arc-ng.pages.dev/components/textarea/),
[Tooltip](https://arc-ng.pages.dev/components/tooltip/).

## Make it look like yours

Set your brand colour and corner size once. Every component follows, in light and dark.

<a href="https://arc-ng.pages.dev"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/brand-dark.webp"><img src=".github/readme/brand-light.webp" alt="The same components with a green, orange, black and indigo brand colour" width="100%"></picture></a>

## Use it with an AI agent

The MCP server lets your agent search the library, read the rules and add the real code. For Claude Code:

```bash
claude mcp add arc-ng -- npx -y arc-ng-mcp
```

The [guide for AI agents](https://arc-ng.pages.dev/docs/ai/) also covers Cursor and VS Code.

## Pro

[Pro](https://arc-ng.pages.dev/pro/) will add more blocks, such as a data table, a kanban board and a chat, and three whole apps. It is not on sale yet, but you can try all of it on the website.

## Work on this repository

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

Two things are not under the MIT License:

- **The website** in `projects/docs` has [its own licence](projects/docs/LICENSE). All rights reserved.
- **Pro blocks and templates** have a separate paid licence. Their source code is not in this repository.

Code from other projects keeps its own licence. See the [third-party notices](projects/ui/THIRD_PARTY_NOTICES.md).
