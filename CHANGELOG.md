# Changelog

All notable changes to Arc-NG are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- **`prompt-input`**: a filled field without a border, that starts at one line and grows with the text. Attached files stay on one line that scrolls.
- **Page styles (`base.css`)**: thin scrollbars in the colours of the theme.

### Added
- **`prompt-input`**: attached pictures show a small preview. Each attachment has a `previewUrl`, which works until the prompt input is removed.

### Five new free blocks
- **`area-chart-card`**, **`bar-chart-card`** and **`donut-chart-card`**: charts in a card with a total, its change, loading and empty states. The donut follows the pointer.
- **`data-table`**: search, filters, sorting, pages, hidden columns, and actions for one or many rows.
- **`model-picker`**: a menu to choose an AI model, grouped by maker.

### Brand colour for marketing blocks
- **Tokens**: `--brand`, `--brand-foreground` and `--brand-text`, a blue that only marketing blocks use. `--brand-hover` and `--brand-soft` follow it. The app blocks stay neutral.
- **Scenes**: `scene-sky` draws clouds by day and a night sky in dark mode, and `scene-world` a glowing horizon in it. `scene-lit` marks the plan you recommend. CSS only, from your brand colour.
- **Buttons**: `raised-brand` and `raised-ink` are lit from above and go down when pressed.
- **Type**: `text-section` and `text-banner` follow the width of the block.

### Website
- Three new Pro blocks to try, for the pages that sell: feature comparison, FAQ section, and CTA with footer.
- A fourth whole app: AI Agent Workspace, with a chat, agent runs, approvals and checkpoints.
- Four new Pro blocks to try: audit log, billing overview, notifications inbox and permissions matrix.

## [0.5.0] - 2026-12-31

### Ten new components
- **`stepper`**: the steps of a task, across or down. With `linear`, people can return to every step they reached, but not go past it or past an error. Bind `furthestStep` to save it or to start again.
- **`tag-input`**: tags typed with Enter or a comma, with suggestions and an optional limit. Works with `formControl`, `ngModel` and `formField`.
- **`compare`**: two pictures or views with a divider to drag. On touch, the page still scrolls over it.
- **`range-histogram`**: a range with two handles below bars that show how many there are of each value.
- **`diff-text`**: the words that changed between two texts, in one text or side by side. Line breaks stay, and a screen reader hears where a change starts and ends.
- **`accordion`**: titles that open one at a time or several at once. Bind `opened` to open an item from code.
- **`breadcrumb`**: the path to a page, with a menu for the pages in the middle of a long path.
- **`pagination`**: page buttons that keep their place, and a short form where there is little space. Choose the parts with `showRange`, `showPageSize`, `showPages` and `showJump`, a field to jump to a page.
- **`number-input`**: an amount with plus and minus buttons, written and read in the language of the reader, with currency and percent. Letters cannot be typed.
- **`input-otp`**: boxes for a one-time code. Pasting, password managers and the code suggestion of a phone work.
- **Other languages**: `stepper`, `tag-input`, `range-histogram`, `diff-text` and `pagination` take their words from `labels`. `range-histogram` writes numbers in the language of the app or of `locale`.

### Prompt input and pricing picker
- **`prompt-input`**: `suggestions` shows starter prompts above the field, `contextUsage` shows how full the context is, and `labels` takes every word in your language.
- **`pricing-picker`**: a plan can have a `footnote`, and `appearance="bezel"` gives each plan a card of its own in a shared frame. The single panel with dividers stays the default. The check marks of the features now sit in a soft circle.

### AI blue
- **Tokens**: `--ai` is a darker blue, so white text on it is easy to read. `text-ai` uses the new `--ai-text`, which is lighter in dark mode. Copy the tokens again to get both.

### Dates read and written in the right language
These change what users see and what a field accepts. Copy the components again to get them.

- **`date-picker`**: typed numbers are read in the order of `locale`, or else the app's `LOCALE_ID`. `01/02/2027` is 2 January in `en-US` and 1 February in `en-GB`; the other order is refused instead of swapped. A month name must be whole, in that language or in English: `maybe` is no longer read as May.
- **`date-picker`**: the field shows `Jan 14, 2027` instead of `Thu Jan 14 2027`, and `01/14/2027` while you edit it. A format of your own, on the picker or in the config, still wins, also when `locale` is set.
- **`date-picker`**: several dates are typed in the order of the language too, not always as day, month, year.
- **`date-picker`**: `parseDate` and the format functions get the locale as a second argument. Existing functions keep working.
- **`calendar`**: with a `locale`, a day is named as that language says a date, such as `2027年1月14日木曜日`.
- **`calendar`**: with a `locale`, the month, year and arrow buttons are named in that language. The calendars and date pickers take `previousLabel`, `nextLabel`, `monthLabel` and `yearLabel`, and a calendar with a `locale` says so with `lang`.
- **`calendar`**, **`date-picker`**: on a phone, both arrows of a range are above the first month.
- **`combobox`**: the list of a multiple combobox says that several options can be chosen.
- **`calendar`**, **`date-picker`**: while you choose the end of a range, the days up to the pointer or the focus are marked.
- **`select`**: a letter on the closed button opens the list on the option that starts with it. Nothing is chosen until Enter.
- **`combobox`**: a screen reader hears how many results a search leaves. Change the words with `resultsLabel` and `noResultsLabel` on `hlm-combobox-content`.

### Pro blocks checked in a browser
- **`approval-queue`**: after an answer, the next request gets the focus, so the keyboard shortcuts keep working. No more space before the comma after the agent's name.
- **`dropdown-menu`**: a wide menu on a narrow screen opens under the middle of its button instead of running off the screen. This also fixes `model-picker`.
- **`kanban-board`**, **`multi-step-form`**: card titles and step buttons are 44px high on touch.
- **`kanban-board`**: two boards on one page no longer repeat ids.
- **Examples**: the chat examples show what is sent, and the approval examples count the answers.

### Copy button and label example
- **`copy-button`**: it keeps one width, that of its longest label, so nothing moves when it is pressed. A short label such as "Copy" makes a slightly wider button than before.
- **Example**: the label around a checkbox is 44px high on touch.

### Input group and examples
- **`input-group`**: a click on the text or icon beside a field focuses the field.
- **Examples**: fixed text is read with its field, loading examples have words for screen readers, and there are new disabled, invalid and in-a-form examples.

### Popover, avatar group and badge
- **`popover`**: Tab past either end closes it and returns to its button, instead of jumping to the top of the page. Its description is read with its title.
- **`avatar`**: avatars in a group overlap less and use small initials, so no letter is covered.
- **`badge`**: a badge that is a link has a larger touch area.
- **Examples**: avatars with pictures, a named explanation popover, and an alert button that keeps focus while it works.

### Slider, textarea and form examples
- **`slider`**: the two handles of a range have different names, a disabled slider says so, and `valueText` reads a value with its unit. `thumbLabels` renames the handles.
- **`textarea`**: grows up to a maximum height, then scrolls. Add `max-h-none` for the old behaviour.
- **Examples**: stacked checkboxes and radios are 44px high on touch, and a checkbox description is read once.

### Added
- **Website**: the sidebar has its own AI section (Chat, Agents, Usage), and the main sections open and close.
- **Four Pro AI blocks**: `agent-run` (follow a task step by step, or as a small status pill), `run-checkpoints` (saved points and dropped tries), `approval-queue` (what agents wait for, with keyboard shortcuts) and `tool-usage` (calls, success rate and time of each tool).
- **`model-picker`** (Pro): choose an AI model, grouped by maker, each with its logo.
- **`prompt-input`**: models can have a logo (`icon`).
- **AI colour**: `ai`, `ai-soft` and `ai-foreground` tokens, used only by AI blocks. Change them to give your AI its own colour.
- **`chat-panel`** (Pro): switch agents in the header (`agents`, `agentId`), and show what a prompt is about (`context`).
- **`agent-steps`** (Pro): `appearance="plain"` for inside a chat, and your own button texts (`approveLabel`, `rejectLabel`).
- **`prompt-input`**: `quote` shows the passage the prompt is about, and sends it along.
- **`input`** examples: show or hide a password, and a clear button.
- **`field`** example: required and optional fields, in words.

### Changed
- **`message-list`**, **`prompt-input`**, **`chat-panel`** and **`agent-steps`**: the assistant's mark, your messages, send and approve use the AI colour instead of the brand colour.

### Fixed
- **Menus**: the name and the description of an item line up. Before, the name was centred.
- **`table`**: the scrolling box of a wide table is named after the table, for screen readers.
- **Form examples**: sending a form with errors moves the keyboard to the first one.
- **`sheet`**: content taller than the screen scrolls, with the close button kept in view. Before, it was cut off.
- **`dialog`** and **`sheet`**: `disableClose` now also works when it is set while the dialog is open, such as while saving. Before, Escape and a press outside still closed it.

## [0.4.0] - 2026-12-29

### Added
- **Templates** (Pro): the three apps have a searchable sidebar with a summary card, and their figures are cards with one large chart.
- **`stats-overview`**: `appearance="cards"` gives each figure its own card, and a `featured` figure has a large chart with its highest, lowest and average.
- **`stats-overview`**: a figure can have an `icon` and a `note`, draw its trend as bars (`chart`, `color`), or show how much of a `limit` is used.
- **Website**: the homepage team app opens on a new Overview screen.
- **`sidebar-nav`**: `searchable` filters the items, an item with `color` shows a coloured dot in place of its icon, `#summary` holds a short card above the footer, and counts sit in a small pill.
- **`message-list`** and **`chat-panel`** (Pro): replies start with the assistant's mark and name, and your own messages are tinted with the brand colour.
- **Website**: a richer homepage app. The board has the whole width, and Kanban columns no longer squeeze their cards.
- **`alert`**: `appearance="soft"` fills the background with the colour of the variant.
- **`badge`**: `shape="rounded"` for small corners, and a `destructive-soft` variant.
- **`button`**: a `destructive-soft` variant, the filled one for confirming a delete.
- **`dialog`** and **`alert-dialog`**: a little less padding and space inside.
- **`alert-dialog`**: a new component for actions that cannot be undone. It is announced as an alert, starts on Cancel, stays open on a press outside, and can be held open while the work runs (`disableClose`).
- **`tabs`**: an example with many tabs and arrow buttons (`hlm-paginated-tabs-list`).
- **`sonner` (toast)**: nine positions, with `middle-left`, `middle-center` and `middle-right` added to Sonner's six. `toastPosition()` places a single toast. A new example shows them.
- **`combobox`**: a new component. A text field that filters a list, with one value or several as chips, groups, forms, and examples for server results.
- **Calendars and date pickers**: the month and year in the header open grids, so a far date takes a few clicks (`captionLayout="drilldown"`, now the default; `label` gives the old header). Shift with Page Up or Page Down moves by a year. A `locale` input sets the language, the first day of the week and how a picker shows its date. The pickers pass `dateDisabled`, `weekStartsOn` and `highlightDays` on, and typed days obey `dateDisabled`. A picker opens on the chosen day, or today, and its popover has a name (`popupLabel`).
- **`command`**: search finds every typed word in any order, ignores accents, and an item can have more words (`keywords`). The number of results, or that there are none, is read out. The field and the list have names.
- **Date picker examples**: typed input with an error message, and several days.
- **Pro blocks**: `top-bar` breadcrumbs support optional Angular `link` (`routerLink`) taking precedence over `href`. `file-upload` and `usage-meter` accept an optional `locale` input for `Intl` formatting (defaulting to `'en'`).
- **Tests**: added unit tests for `dialog`, `tooltip`, `tabs`, `calendar`, `calendar-range`, `select-multiple`, and `input-group`, plus the three `field` form demos (`reactive-form`, `template-form`, `signal-form`). Added shared `projects/test-setup.ts` polyfills for `ResizeObserver` and `IntersectionObserver` in jsdom.

### Changed
- **`tabs` (`hlm-paginated-tabs-list`)**: rebuilt on native scrolling, so it scrolls smoothly and under a finger. The arrows sit inside the list over a fade, and each shows only when there are more tabs on its side. It no longer extends `BrnTabsPaginatedList`, so `disablePagination`, `selectFocusedIndex` and `indexFocused` are gone.
- **MCP server (`get_block`)**: returns a concise summary by default (install command, imports, parts, API, example, docs link and npm packages, under 2,500 tokens). Pass `include: "source"` to read the item's own source files, or `include: "all"` to also include dependent UI component files. Clients that expected `files` without passing `include` should update their call.
- **Security & packaging**: `projects/cli` and `projects/mcp` now run `check-pro-leaks.mjs --required` in `prepublishOnly` so publishing fails closed under any package manager when `arc-ng-pro` is missing. `projects/ui/package.json` is now marked `"private": true`.
- **Pro blocks**: `data-table` highlights selected rows with `bg-accent` and drops blank filler rows while searching or filtering (keeping stable height across pages). `team-members` caps its reserved minimum height for large teams and enlarges the clear-search button on touch screens. `message-actions` enlarges its copy button touch target to 44px on coarse pointers.

### Fixed
- **`button`**: a disabled link (`a[hlmBtn]`) is announced as disabled.
- **`dialog`**: the close button stays in view while long content scrolls.
- **`dropdown-menu`**: radio items take `inset`, like the other items.
- **`dropdown-menu`**: a long menu or submenu has a maximum height and scrolls instead of running off the screen, and a menu is named after its button unless it has a name of its own.
- **`tabs`**: the focused tab panel has a visible outline.
- **`sonner` (toast)**: with more than one `hlm-toaster` on a page, toasts were drawn once per toaster and spread apart under the pointer. Only the first toaster draws now.
- **`sonner` (toast)**: the toaster follows the `.dark` class of the page when `theme` is not set, a focused toast has a visible outline, the close button uses the token colours, and a `style` of your own is added to the token colours instead of replacing them.
- **Fields**: the focus outline of `input`, `textarea`, `select`, `input-group` and `combobox` is thinner, a single 1px border in the `ring` colour.
- **Calendar grids**: the focused day, month or year has one outline instead of two, and years and months spread over the whole calendar.
- **Date range picker on phones**: it scrolls within the screen, and days are larger on touch screens.
- **`calendar`**: screen readers hear each day in full, such as "Thursday, 14 January 2027", and the weekday names. The day grid is named after its month. Today is marked with `aria-current`. With month and year menus, the menus have names (`monthLabel`, `yearLabel`), the grid keeps its name, a new month is announced, and the year menu ends at `min` and `max`.
- **`date-picker`**: a typed `2027-01-14` is that day in every time zone, and a day that does not exist, such as `Feb 30 2027`, is refused and no longer becomes another one. Text without a four-digit year and a day, such as `14 Jan` or `Jan 2027`, is no longer guessed. A custom `parseDate` is not affected.
- **`select`**: the list is named after its button, and a list with several values says that it takes several.
- **Free blocks (`@container` & submitting)**: migrated `activity-feed`, `auth-screens`, `message-list`, and `stats-overview` from viewport `sm:` classes to `@container` / `@sm:`. `auth-screens` now disables SSO provider buttons while `submitting` is `true`.
- **`segmented`**: pressing arrow, `Home` or `End` keys when `options` is empty no longer throws, and unselected segments respond to hover.
- **UI focus & state polish**: `checkbox` keeps the 3:1 `ring-ring` focus indicator when invalid; `month-year-calendar` matches the standard `ring-2 ring-ring` focus ring; `calendar`, `calendar-range` and `calendar-multi` keep selected days readable under hover (and remove stale `bg-muted` range styling); `badge` adds `outline-none`, scopes `ghost` hover to links, and adds link pressed states; `dropdown-menu` destructive items show a pressed state; `dropdown-menu` disabled-item listeners clean up on destroy; `select` trigger answers to hover and press; `tooltip` adds `shadow-popover`; `button` aligns `outline` hover to `in oklch` and no longer removes a static `aria-disabled="true"` when `[loading]` returns to `false`.
- **`sidebar-nav`** & **`message-list`**: collapsed rail tooltips open inward in right-to-left apps, and closed chevrons mirror properly in right-to-left.
- **`prompt-input`**: removes redundant static border utility classes so state borders never collide.
- **CLI**: `missingTokens` checks tokens per CSS theme scope (`:root`/`.light`, `.dark`, `@theme inline`), so a missing `.dark` override is now reported even if the token exists in `:root`.
- **MCP server**: searching `"calendar"` now ranks the free `calendar` component first instead of Pro `date-range-picker`.
- **Pro blocks & templates**: `bar-chart-card` preserves cents on non-integer currency values and positions tooltips logically in right-to-left; `chat-panel` keeps its scroll-to-end button centered in right-to-left; `data-table` sorts string dates chronologically and guards `rowName()` when `columns` is empty; `top-bar` notifications use `ring-ring` focus and `active:bg-accent`; `multi-step-form`, `area-chart-card` and `suggested-prompts` add `cursor-pointer`; `settings-sections` hides avatar initials from screen readers; all three Pro templates mark `activity-feed` as non-clickable (`[clickableItems]="false"`), and `analytics` uses container padding in the assistant view.
- **Website demos & docs**: `demo-top-bar` uses `@container` queries instead of window breakpoints; `demo-agent-steps` mirrors its closed chevron in RTL; `demo-data-table` labels row controls from the first visible column; `demo-usage-meter` guards `limit = 0`; `demo-multi-step-form` adds `cursor-pointer`, `forceInvalid`, `role="alert"` and reserved error height; `empty-states` and `auth-screens` previews show interactive status feedback; updated the stale localization note in `/docs`.

## [0.3.3] - 2026-12-28

Run `npx arc-ng@latest update` to get the repaired `dropdown-menu` in your app.

### Added
- **`message-list`**: a complete chat to copy, with a reply that arrives word by word, stop, try again, sources and formatted text. Connect your own AI by changing one function. The installation guide shows how.

### Changed
- **`agent-steps`** (Pro): shows what a step will send while it waits for approval. An answer is sent once, and the list stays open after it.
- **`kanban-board`** (Pro): the events have `undo()`, which puts a card back when a change could not be saved. `cardMove` has `fromIndex`, also reports a new order in the same column, and `cardAdd` has the new card. `cardDefaults` sets what a new card has. New cards no longer get the initials "ME".
- **`kanban-board`** (Pro): the menu of a card can change its order. Moves are read out, the focus stays on the card, and the drag handle is easier to touch.
- **Pro blocks**: each block fits the space it is in, not the size of the window, so it also works in a narrow column or beside a sidebar. If you set sizes for a block with your own classes, check them after the update.

### Fixed
- **`dropdown-menu`**: the keyboard works when the first or last item is disabled. Before, the focus stayed on the button and no item could be reached. Disabled items can now have the focus and are read out, but still do nothing.
- **Website**: an example that uses another block names the command that adds it.
- **`chat-panel`** (Pro): links beside text in brackets, and addresses that end in a bracket, are read correctly.
- **`top-bar`** (Pro): the account menu is no longer cut off beside a sidebar on a tablet. The page name stays readable, and the links before it show when there is room.
- **`date-range-picker`** (Pro): the last column of days is no longer cut off in a narrow column.
- **`team-members`** (Pro): the menu of a member lines up with its button.

## [0.3.2] - 2026-12-28

Dialogs and drawers use a new design token, `--overlay`. Run `npx arc-ng@latest update` to get it. If you edited your tokens file, `update` leaves it alone and prints two lines to add at the end of it. Without them, the page behind a dialog is not dimmed.

### Added
- **Design tokens**: `bg-overlay`, which dims the page behind a dialog or a drawer.
- **`table`**: plain styled rows and columns, with a caption, totals and a container that scrolls when the table is too wide. It has no sorting, filters or pages.
- **`button`**: `loading` shows a spinner. The button keeps its width, its name and the focus, and cannot be pressed twice.
- **`badge`**: `success` and `warning` variants.
- **Six components**: `field`, `radio-group`, `alert`, `progress`, `sheet` and `collapsible`. `field` connects a label, help and errors to a control without ids of your own.
- **`sidebar-nav`**: items can be real links. Set `link` for a page of your app, or `href` for any other address, and people can open them in a new tab. The item of the open page is selected for you, also after the Back button.
- **`sidebar-nav`**: `icon` takes the name of any icon your app provides, and a `#footer` template puts an account menu at the bottom.
- **`auth-screens`**: `labels` changes any text, for example to another language. Providers can have an `icon`, and a `#terms` template shows your terms when someone creates an account.
- **`activity-feed`**: `actorPhoto` shows a photo, `[clickableItems]="false"` makes the events plain text, and `labels` changes the other texts.
- **`empty-states`**: `#icon` and `#actions` templates for your own icon and links.
- **`pricing-picker`**: `priceLabel` shows a word such as "Custom" in place of a price, and `labels` changes the other texts.
- **Forms**: a complete example with reactive forms, `ngModel` and signal forms on the page of `field`, and a section in the installation guide.
- **`segmented`**: a `disabled` input. In a form it now follows the disabled state, counts as touched when focus leaves it, and shows its error.

### Fixed
- **`slider`** can be used in signal forms. Before, `[formField]` did not compile, because Angular expects `min` and `max` to have the type of the value.
- **`select`** and **`date-picker`** count as touched when someone tabs past them, so the error of a required field shows. Before, they had to be opened first.

### Changed
- **`dropdown-menu`** fades out when it closes, about as fast as it opens. The focus goes back to the button at once. With reduced motion, the menu closes at once too.
- **`checkbox`** and **`switch`** read out the help and error of the `field` around them.
- **`sidebar-nav`** uses the new `sheet` as its drawer on phones. The page behind it no longer scrolls, and the drawer slides out when it closes.
- **`sidebar-nav`** imports `@angular/router`, which every app made with `ng new` has.

## [0.3.1] - 2026-12-28

### Changed
- **CLI**: a new README, with a picture, an example to copy and a list of everything that is free. The commands and components are the same as in 0.3.0.

## [0.3.0] - 2026-12-28

Components use a new design token, `--hover`. Run `npx arc-ng@latest update` to get it. If you edited your tokens file, `update` leaves it alone and prints three lines to add at the end of it. Without them, some buttons and rows show nothing under the pointer.

### Added
- **Design tokens**: `bg-hover`, for what is under the pointer. It is equally strong on every surface.
- **CLI**: `add` and `update` say when your tokens file lacks names that the components use, and print the lines to add.
- **MCP server**: agents can list, search and read the 28 components, not only the blocks. Search knows other names, such as "modal" and "toast", and an unknown name gets suggestions.
- **`stats-overview`**: `fractionDigits` and `currency` for a figure, so prices can show cents, and `locale` for the whole block. `delta` and `trend` are optional.

### Changed
- **Colours**: selected items (`bg-accent`, `bg-secondary`) are a little stronger, so they stand out in dark menus and on light pages.
- **`button`**, **`dropdown-menu`**, **`select`**, **`command`**, **`tabs`** and **`segmented`** show when they are pressed.
- **MCP server**: `get_conventions` returns a guide written for people who use Arc-NG. It used to return the rules for working on Arc-NG itself.
- **Website**: Arc-NG Pro is not for sale yet. You can try its demos and ask for early access.

### Fixed
- **`button`**, **`sidebar-nav`**, **`activity-feed`** and **`message-list`**: the colour under the pointer was almost invisible, or missing on a filled surface.
- **`command`**: Enter no longer runs a hidden command when the search finds nothing.
- **`calendar`** and **`date-picker`**: the days inside a range are clearly visible.
- **`stats-overview`**, **`auth-screens`** and **`empty-states`**: screen readers announce that they are loading.
- **MCP server**: the inputs of `data-table` include `trackBy`.
- **Website**: previews no longer flash. Each one loads once and appears when it is finished, instead of losing its styles or changing its font in front of you. The Back button changes the page together with its preview.
- **Website**: the calendar in the preview of `date-range-picker` works with the arrow keys, and example tables show the same days in every time zone.

## [0.2.2] - 2026-12-26

### Added
- **CLI**: `init`, `add` and `update` install packages with pnpm, Yarn or Bun when your project uses them.
- **CLI**: `init` and `add` say so when your app has an Angular version older than 22, or a PostCSS file that does not run Tailwind. `--skip-install` prints the packages to install.
- **Website**: an example that uses other components or packages now shows the command that adds them.
- **`stats-overview`**: `emptyTitle` and `emptyDescription`.

### Changed
- **`pricing-picker`**: the saving beside "Yearly" is worked out from your prices. Set `annualSavingsLabel` for your own words, or to an empty text to hide it.
- **`dropdown-menu`**: a submenu opens beside its item. It used to open below and cover the next ones.
- **`sidebar-nav`**: the group of the current page opens by itself, and closing the menu on a phone no longer changes the sidebar on wide screens.

### Fixed
- **`auth-screens`**: an app that added only this block did not compile, because `segmented` was not installed with it. Run `npx arc-ng@latest update`.
- **`auth-screens`**: signing in no longer asks for 8 characters, only creating an account does. Errors go away when you switch between the two, and screen readers read them with their field.
- **`dialog`**: a dialog taller than the window scrolls, so its buttons can always be reached.
- **`date-picker`**: typed dates follow `minDate`, `maxDate` and `maxSelection`, a range cannot end before it starts, and leaving the field without typing keeps the time of day.
- **`popover`**: `hlmPopoverTitle` names the popover for screen readers.
- **`message-list`**: scrolls to your newest message, also while the answer loads.
- **`sidebar-nav`**: icons in the narrow sidebar have names for screen readers.
- **`switch`** and **`select`**: large enough to press on touch screens.
- **`tabs`**, **`button`**, **`calendar`**, **`avatar`** and **`message-list`**: arrows, spacing and marks are on the right side in right-to-left apps.
- **`copy-button`** no longer stays on "Copied" when it is disabled, and **`segmented`** leaves Alt and arrow to the browser.
- **CLI**: `update` brings back a deleted tokens file, page styles or component, as its own advice says. An older CLI no longer replaces newer files.
- **CLI**: `add` stops outside a project, and errors name the file or option that is wrong.
- **MCP server**: search matches whole words, and `get_block` returns the command that installs the block.
- **Website**: links to a heading stop below the top bar, and menus no longer keep the theme of an example.

## [0.2.1] - 2026-12-25

### Added
- **Website**: online at [arc-ng.pages.dev](https://arc-ng.pages.dev). Shared links show a picture, and every page has its own description.

### Changed
- **Home page**: opens with four working apps made from blocks. Pro, setup and questions are shorter, and the logo has a new red, which also lights the first screen and the footer a little. Components stand on coloured stages, in brand accents, and five blocks show how they move.

### Fixed
- **CLI**: `init`, `add` and `update` install npm packages before they write files. A running app no longer shows an error while the packages install, and nothing changes in your app if npm fails.
- **CLI**: no more Node deprecation warning on Windows after `init`, `add` and `update`.

## [0.2.0] - 2026-12-24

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
- **Website**: every component page shows each case on its own, with a preview and its code. Block pages now do too: 126 cases for 23 blocks and 142 for components, such as variants, sizes, loading, empty and error. Each one can be switched to dark and to right to left.
- **`arc-count-up`**: `fractionDigits` input for a fixed number of decimal places.

- **CLI**: `add` takes several names, `update` also takes component names, and `add --dry-run` shows what would change. `init --project <name>` chooses the application in a workspace with several.
- **Design system**: a new page at `/docs/foundations` shows every colour with its contrast, and the type, spacing, radius, depth and motion scales.
- **Website**: a new homepage. A working dashboard that you can build again, switch to dark or light, and turn right to left; seven working scenes; a panel that applies your brand colour and corner size; and what an AI agent does with a request, from search to finished block.
- **CLI**: `init --base` adds page styles (`arc-base.css`). A new app with an empty stylesheet gets them without the flag.
- **`team-members`** and **`settings-sections`** (Pro): `inviting` and `inviteErrorMessage`, and `deleting` and `deleteErrorMessage` in settings, show progress and failures.
- **`sidebar-nav`** and **`top-bar`** (Pro): `flush` joins the block to the edge of the app with one dividing line instead of a card.
- **`area-chart-card`** (Pro): the tone `chart-past` draws an earlier period in grey.
- **`checkbox`** and **`switch`**: a `tone` input with the status colours `success`, `warning` and `danger`. Set `--primary` on them for your own colour.
- **`pricing-picker`**: `featuresTitle` on a plan, for a line such as "Everything in Starter, plus".
- **Website**: previews show Arabic text when you switch them to right to left. The installation guide explains how to set up a right-to-left app.
- **Website**: new examples for split buttons, menu sides, menus at the edge of the screen, several selected values, and checkbox and switch colours.

### Changed
- **`pricing-picker`**: the recommended plan is raised above the others with a solid badge. Yearly prices show the monthly one crossed out beside them. Plans sit side by side when the block itself has room, not the screen.
- **`top-bar`** (Pro): the search field is wider.
- **Website**: the Code tab of a component or block shows how to use it. The installed files moved to a Source tab.
- **Website**: a shorter homepage about apps of every kind, not only dashboards. Seven working blocks share one stage under the headline, an agent works on an app beside its conversation, and a panel takes on your brand colour. Pro is shown by its finished apps and by what its blocks do, there and on its own page. Product pages have the same compact header.
- **Website**: links to other sites and to Markdown files open in a new tab.
- **Tokens**: `arc-tokens.css` no longer has rules for `*`, `body`, buttons or icons, and no `!important`, so adding Arc-NG changes much less in the rest of your app. The values are in a CSS layer, so yours win. If your app relied on the page background, text colour, fonts or default border colour, run `arc-ng init --base`.
- **Tokens**: deeper dark surfaces, larger radii (6, 8, 12 and 16px) and brighter chart colours in the dark. New `shadow-panel` for panels, and `icon-*` for the size and colour of an icon. `ease-out` and `text-xl` have Tailwind's own values again: use `ease-standard` and `text-title` for ours.
- **Website**: the footer appears only on the home, Pro, pricing, changelog, roadmap and legal pages.
- **Templates** (Pro): SaaS Admin, Analytics and CRM fill the window like an app, with more data and denser screens. Analytics has an assistant, and SaaS Admin shows what the plan has used.
- **Website**: the showcase is one large live app with screens to choose from. The table, board and date picker in the template previews now work.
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
- **`message-list`** and **`chat-panel`** (Pro): a long conversation no longer lets the page around it scroll into empty space.
- **Website**: dark pages no longer flash white while they load.
- **`dropdown-menu`**: an open menu follows its button while any part of the page scrolls, and changes sides when there is no room left. It also lines up with the other edge of the button instead of leaving the screen.
- **`popover`**: a centred popover near the edge of the screen is no longer cut off. **`top-bar`** (Pro): notifications and the account menu line up with their buttons.
- **`select`**: several long values end in … inside the button instead of running out of it.
- **`arc-base.css`**: large Arabic, Persian and Urdu text keeps its letters joined.
- **`select`** and **`date-picker`**: `aria-label` and `aria-describedby` on the trigger now reach its button, so screen readers announce labels, hints and errors. Pass them as `[aria-label]` instead of `[attr.aria-label]`.
- **`auth-screens`**, and **`settings-sections`** and **`team-members`** (Pro): field ids are unique, so labels keep working with several on one page.
- **`area-chart-card`** (Pro): the headline uses `valueFormat` unless you set `headlineFormat`, so a count no longer gets a dollar sign. Dates under the chart no longer touch on phones, and the labels stay at their lines in right-to-left layouts.
- **`data-table`** (Pro): a wide table no longer makes the whole page scroll sideways on phones.
- **`card`**: panels have the light top line in dark mode, like the blocks.
- **`sidebar-nav`**, **`activity-feed`** and six Pro blocks: text starts on the right side in right-to-left layouts, and the phone menu slides in from there.
- **`command`**: a command list that is part of a page no longer scrolls the page to itself when it loads.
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
