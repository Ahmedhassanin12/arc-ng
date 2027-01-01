# Arc-NG

47 free UI components and 8 finished blocks for Angular apps. One command copies the source into your project, so you own it and can change anything. Built with signals, Tailwind CSS 4 and [Spartan](https://www.spartan.ng).

**[See and try everything at arc-ng.pages.dev](https://arc-ng.pages.dev)**

[![A calendar, a trip form, a packing list, a price range with bars and a text with its changes marked, made from Arc-NG components](https://raw.githubusercontent.com/Ahmedhassanin12/arc-ng/master/.github/readme/components-light.webp)](https://arc-ng.pages.dev)

- **Your code:** the files are in your app, and an update leaves the ones you edited alone.
- **Ready for real apps:** dark mode, right-to-left, phones, keyboard and screen readers.
- **Your look:** set your brand colour and corner size once, and every component follows.

## Start

You need Angular 22 or later, Tailwind CSS 4, and Node.js `^22.22.3`, `^24.15.0` or `>=26`. `init` sets up Tailwind if your app does not have it.

Run these in the folder with your `angular.json`:

```bash
npx arc-ng init
npx arc-ng add stats-overview button
```

The first command adds the design tokens. The second one copies a block and a component, with everything they use.

Then use them like any other component of your app:

```ts
// src/app/app.ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcStatsOverview, type StatItem } from './blocks/stats-overview/stats-overview';
import { HlmButton } from './ui';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStatsOverview, HlmButton],
  template: `
    <main class="grid gap-6 p-6">
      <arc-stats-overview title="December" [stats]="stats" />
      <button hlmBtn type="button" class="justify-self-start">Download report</button>
    </main>
  `,
})
export class App {
  protected readonly stats: StatItem[] = [
    { id: 'revenue', label: 'Revenue', value: 48210, format: 'currency', delta: 0.126 },
    { id: 'customers', label: 'Paying customers', value: 1284, delta: 0.041 },
  ];
}
```

## What you can add

**13 blocks**, finished parts of an app that work with your own data:

| Name | What it is |
|---|---|
| [`sidebar-nav`](https://arc-ng.pages.dev/blocks/sidebar-nav/) | Side menu that folds to icons, and becomes a drawer on phones |
| [`stats-overview`](https://arc-ng.pages.dev/blocks/stats-overview/) | Key figures with their change and trend |
| [`message-list`](https://arc-ng.pages.dev/blocks/message-list/) | Conversation with an AI assistant |
| [`prompt-input`](https://arc-ng.pages.dev/blocks/prompt-input/) | Text field for an AI assistant, with files, tools and a model picker |
| [`pricing-picker`](https://arc-ng.pages.dev/blocks/pricing-picker/) | Plans side by side, with monthly and annual prices |
| [`auth-screens`](https://arc-ng.pages.dev/blocks/auth-screens/) | Sign in, sign up and reset the password |
| [`activity-feed`](https://arc-ng.pages.dev/blocks/activity-feed/) | What happened, who did it and when |
| [`empty-states`](https://arc-ng.pages.dev/blocks/empty-states/) | Six messages for when there is nothing to show |
| [`data-table`](https://arc-ng.pages.dev/blocks/data-table/) | Table with search, filters, sorting, pages and actions |
| [`area-chart-card`](https://arc-ng.pages.dev/blocks/area-chart-card/) | Lines over time, with ranges and a tooltip |
| [`bar-chart-card`](https://arc-ng.pages.dev/blocks/bar-chart-card/) | Months side by side with the year before |
| [`donut-chart-card`](https://arc-ng.pages.dev/blocks/donut-chart-card/) | How a whole is split, with the share of each part |
| [`model-picker`](https://arc-ng.pages.dev/blocks/model-picker/) | Menu to choose an AI model, grouped by maker |

**[47 components](https://arc-ng.pages.dev/components)**: `accordion` `alert` `alert-dialog` `avatar` `badge` `breadcrumb` `button` `calendar` `card` `checkbox` `collapsible` `combobox` `command` `compare` `copy-button` `count-up` `date-picker` `dialog` `diff-text` `dropdown-menu` `field` `input` `input-group` `input-otp` `label` `metric-delta` `number-input` `pagination` `popover` `progress` `radio-group` `range-histogram` `segmented` `select` `separator` `sheet` `skeleton` `slider` `sonner` `sparkline` `stepper` `switch` `table` `tabs` `tag-input` `textarea` `tooltip`

## Commands

| Command | What it does |
|---|---|
| `npx arc-ng init` | Sets up Tailwind and the design tokens |
| `npx arc-ng list` | Lists all blocks and components |
| `npx arc-ng add dialog tooltip` | Adds one or more blocks or components |
| `npx arc-ng@latest update` | Updates the files you have not edited |
| `npx arc-ng@latest update dialog` | Updates one block or component, and the UI files it uses |

| Option | Works with | What it does |
|---|---|---|
| `--project <name>` | `init` | Chooses the application |
| `--base` | `init` | Adds page styles: background, text colour and fonts |
| `--dry-run` | `add`, `update` | Shows what would change and writes nothing |
| `--overwrite` | `init`, `add`, `update` | Replaces files you have edited |
| `--skip-install` | `init`, `add`, `update` | Does not install npm packages, but prints the command that does |
| `--cwd <folder>` | all | Works in another folder |
| `--registry <folder>` | all | Reads components and blocks from another folder |

## Your edits are safe

`init` and `add` keep every file that differs from theirs, and list it. To replace those files, pass `--overwrite`.

`update` refreshes the files you have not edited and adds new ones they need. It leaves your edited files alone, and lists those that have a newer version:

- To take the new version of one file, delete it and run `update` again.
- To take the new version of all of them, pass `--overwrite`. You lose your edits in them.
- If you edited the tokens file and it lacks names that Arc-NG now uses, `add` and `update` print the lines to add.

Use `@latest`, because each release has its own copy of the blocks. An older version refuses to update files that a newer one wrote.

Commit `.arc-ng.json` and `arc-ng.lock.json`, so your whole team gets the same files in the same folders.

## Change the look

Colours, corners, shadows and motion are CSS variables. To use your brand colour, set three of them in your global stylesheet, outside any `@layer`:

```css
:root {
  --primary: oklch(0.45 0.16 265);
  --primary-hover: oklch(0.39 0.16 265);
  --primary-foreground: oklch(0.985 0 0);
}
```

Set the same three inside `.dark`. For dark mode, add the class `dark` to the `<html>` element. The [design system](https://arc-ng.pages.dev/docs/foundations) page shows every variable.

## What `init` changes

- **Global stylesheet:** `init` adds Tailwind and the tokens to the one listed in `angular.json`. Tailwind 4 does not work inside Sass or Less, so those apps get a separate `arc-ng.css`.
- **Tokens:** `arc-tokens.css`. An app with an empty stylesheet also gets page styles in `arc-base.css`.
- **PostCSS:** `.postcssrc.json`, which runs Tailwind. If your app has its own PostCSS file, `init` leaves it alone and says what to add.
- **Settings:** `.arc-ng.json` has the folders for components, blocks and tokens. `arc-ng.lock.json` records what was installed.
- **npm packages:** missing ones are installed with npm, pnpm, Yarn or Bun, whichever your project uses. Packages you already have are never changed. If one is outside the supported range, you are told.

In a workspace with several applications, choose one with `--project <name>`. They all share one folder of components.

The design uses the fonts Hanken Grotesk and JetBrains Mono, which are not installed for you. Without them, the system font is used. The [installation guide](https://arc-ng.pages.dev/docs/) shows how to add them.

## Use it with an AI agent

The MCP server lets your agent search the library, read the rules and add the real code. For Claude Code:

```bash
claude mcp add arc-ng -- npx -y arc-ng-mcp
```

The [guide for AI agents](https://arc-ng.pages.dev/docs/ai/) also covers Cursor and VS Code.

## Pro

[Pro](https://arc-ng.pages.dev/pro/) will add more blocks, such as a kanban board, a permissions table and a chat, and four whole apps. It is not on sale yet, but you can try all of it on the website. `arc-ng list` marks the Pro blocks, and `arc-ng login` and `--key` are for them.

## Help

Found a problem, or missing something? [Open an issue on GitHub](https://github.com/Ahmedhassanin12/arc-ng/issues). The [changelog](https://arc-ng.pages.dev/changelog/) lists what is new.

## License

This package, with the free blocks and components it adds, is under the [MIT License](https://github.com/Ahmedhassanin12/arc-ng/blob/master/LICENSE). Use them in personal and commercial projects. Pro blocks and templates are not part of it and have a separate licence. The `helm` components come from Spartan: see the [third-party notices](https://github.com/Ahmedhassanin12/arc-ng/blob/master/projects/ui/THIRD_PARTY_NOTICES.md).
