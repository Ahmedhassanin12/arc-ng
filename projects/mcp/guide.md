# Arc-NG: guide for AI agents

Arc-NG is a library of Angular components and app blocks. Its source is copied into the app, so the files belong to the app and can be edited. Follow this guide when you add Arc-NG to an app or write screens beside it.

## Add things

1. Run `npx arc-ng init` once per app. It adds Tailwind CSS 4 and the design tokens.
2. Find what you need with `search_blocks`, then read it with `get_block`. Prefer a finished block to several components, and a component to your own markup.
3. Run `npx arc-ng add <name>`. It copies the files, fixes their imports and installs the npm packages. Several names work at once: `npx arc-ng add dialog input label`.
4. Import blocks from `src/app/blocks/<name>/<name>` and components from `src/app/ui`. Examples say `@arc-ng/ui`: replace it with the path to `src/app/ui`. That name is not a package on npm, so never install it.
5. `npx arc-ng@latest update` brings newer versions. It leaves every file you edited as it is and lists it.

Folders can differ. `.arc-ng.json` in the app says which ones it uses.

## Angular

- Angular 22 or newer, standalone components, `ChangeDetectionStrategy.OnPush`.
- Signals: `input()`, `input.required()`, `model()`, `output()`, `computed()`. Use `@if`, `@for` and `@let` in templates.
- Blocks do not fetch. Pass data with inputs, and act on outputs in your page or service.
- For menus, dialogs, popovers, selects and tooltips use the components. They handle focus, keys and layers.

## Design

- Use the token utilities only, such as `bg-card`, `text-muted-foreground` and `rounded-md`. No raw colours, no `dark:` colours. `get_design_tokens` lists them all.
- Dark mode is the class `dark` on `<html>`. Put it there and nowhere else, because menus and dialogs open outside your page's own elements.
- `primary` marks only the next action or the current item. Use one primary button per view.
- Items under the pointer use `hover:bg-hover`, and selected items `bg-accent`.
- Always name the border colour: `border border-border`. Add `cursor-pointer` to your own buttons.
- Colours for status are for status only, and always come with an icon or words.
- Group related items in one panel with dividers, not in rows of identical cards.
- No gradients, glows, labels in capital letters or entrance animations.
- Content must not jump. While it loads, reserve its space with `skeleton`.
- Space comes from the usual Tailwind steps. Controls are 32 or 36px high, and 44px on touch: `pointer-coarse:min-h-11`.

## Accessibility

- Every field has a label, and every button with only an icon has an `aria-label`.
- Focus is always visible: `outline-none focus-visible:ring-2 focus-visible:ring-ring`.
- Everything works with the keyboard, at 390px wide, in dark mode and from right to left. Use `ps-*`, `pe-*`, `start-*` and `end-*` instead of left and right.

## Words

- Buttons say what happens, such as "Invite member".
- Errors say how to fix the problem, and empty states offer the next action.
- Use the app's real data and names. Do not invent customers, quotes or numbers.

## Read more

Every component and block has a page in Markdown with examples, inputs and keyboard keys, such as https://arc-ng.pages.dev/components/dialog.md. The full list is at https://arc-ng.pages.dev/llms.txt.
