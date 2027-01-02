# Arc-NG — rules for AI agents

You are building blocks for Arc-NG, a premium Angular block library for web apps of every kind.
Read this file fully before writing code. `projects/blocks/src/lib/stats-overview` is the
reference block: match its structure, naming and level of polish.

## Stack (do not deviate)
- Angular 22, standalone components only, `ChangeDetectionStrategy.OnPush`.
- Signals everywhere: `input()`, `input.required()`, `model()`, `output()`,
  `computed()`, `effect()`. No `@Input()` / `@Output()` decorators, no RxJS
  for local state, no NgModules, no `*ngIf` / `*ngFor` (use `@if`, `@for`, `@let`).
- Tailwind CSS v4 using design-token utilities only.
- Interactive primitives (menus, dialogs, popovers, comboboxes, tooltips) come
  from `@spartan-ng/brain`. Never hand-roll focus trapping or overlay logic.
- Generated spartan helm components live in `projects/ui/src/lib/helm/<name>/`
  and are exposed as secondary entry points in `projects/ui/package.json`
  (`@arc-ng/ui/<name>`) and re-exported from `@arc-ng/ui`. When adding a new
  helm component via `ng g @spartan-ng/cli:ui <name>`, register its subpath in
  `projects/ui/package.json` `exports` and `projects/ui/src/public-api.ts`.
  Always toggle `.dark` on `document.documentElement` so CDK overlay portals
  inherit dark-mode tokens.

## Design direction
Calm, neutral surfaces with quiet borders. **`primary` (near-black, off-white in dark
mode) marks only what is current**: the next action, the selected item, the focused field. If `primary` does not answer "where am I?" or "what is now?", use a
quieter neutral. Hues appear only in status and charts, `ai` in AI blocks, and `brand` in marketing blocks. Red always means danger, and never
fills the area behind text. The website has one exception, its brand red `--site-red` (#c10007): the logo and
a soft light in two corners of the homepage's first screen and one of the footer (`site-glow`), never on a control. The homepage also shows
components in brand accents (`site-tone-*`) on stages made of the arc of the logo (`site-arcs`). The docs sidebar marks Pro blocks with a small badge in `--brand` (`app-pro-mark`). Links in text have no colour of their own, so always underline them. Links in menus, lists,
buttons and cards are not underlined: their shape or place shows that they are links.

### Marketing blocks
Comparison, FAQ and footer have to catch the eye, so they follow other rules than the blocks of an app. They are rich:
depth and light, never flat areas of one colour.
- **Sky.** `scene-sky` is clouds by day and a night sky in dark mode, all from `--brand`. `scene-world` is a large circle in it whose edge
  catches the light, such as where the footer rises. Text on the sky takes its colour from `scene-sky`.
- **Buttons.** `raised-brand` for the one thing to do, `raised-ink` for the second. They are lit from above and go down when pressed.
- **Recommended plan.** `scene-lit` marks it.
- Never use a picture of a gradient, or a second colour for the main button.
- Text must reach 4.5:1 on the lightest and darkest part behind it: measure it, in both modes and at 390px.
- App blocks (tables, forms, settings, billing) never use `brand`, `scene-*` or `raised-*`.

## Design tokens (projects/ui/src/styles/tokens.css) — never hard-code values
`tokens.css` only defines names: no rules for `*`, `body`, `button` or any other element, and no
`!important`. Page styles are in the optional `base.css`. Components must look right without it, so
each one names its own border colour, icon size and pointer. `/docs/foundations` shows every token.
| Use | Utilities |
|---|---|
| Surfaces | `bg-background` `bg-card` `bg-popover` `bg-muted`, and `bg-overlay` to dim the page behind a dialog or drawer |
| States | `hover:bg-hover` under the pointer, on any surface. It is see-through, so buttons that float above content mix it into `card` instead. `bg-accent` selected, and `active:` pressed. Every button answers to all three |
| Text | `text-foreground` `text-muted-foreground` `text-card-foreground` |
| Accent | `bg-primary` `hover:bg-primary-hover` `text-primary` |
| AI | `text-ai` `bg-ai` `bg-ai-soft` `text-ai-foreground`, only in AI blocks: the assistant's mark, its running work, your message to it and send |
| Brand | `bg-brand` `hover:bg-brand-hover` `text-brand-foreground` `text-brand` `bg-brand-soft`, `scene-sky` `scene-world` `scene-lit`, `raised-brand` `raised-ink`, only in marketing blocks. `text-brand` is lighter in the dark, so for words on `bg-brand-foreground` use `text-[var(--brand)]` |
| Status | `text-success` `bg-success-soft` `text-warning` `bg-warning-soft` `text-danger` `bg-danger-soft` |
| Charts | `--chart-1` .. `--chart-6` in order (use via `var(--chart-N)`), starting with blue and teal; `--chart-past` for earlier periods beside a current one in `--chart-1`. Name lines where they end instead of in a legend, and keep the scale when a line is hidden |
| Lines | `border border-border` and `divide-y divide-border` separate (faint, and never without the colour); `border-outline` for buttons; `border-input` for fields and checkboxes (3:1), but not for the AI prompt input: its fill shows it and its cursor shows the focus; `ring-ring` for focus |
| Shape | `rounded-sm` 6px menu items, `rounded-md` 8px controls, `rounded-lg` 12px cards and menus, `rounded-xl` 16px dialogs, chat bubbles and composers, `rounded-full` avatars, dots, and the pills and send button of AI blocks |
| Elevation | `shadow-popover` menus and tooltips, `shadow-dialog` dialogs; cards have a border and `shadow-panel`, a light top line seen only in the dark |
| Type | `text-xs` 12 axis labels, timestamps, badges and initials in avatars only, `text-sm` 14 interface, `text-base` 16 reading, `text-title` 20 titles, `text-figure` 28 key figures, `text-display` 40 page headings. Marketing blocks: `text-lg` 18 intro, `text-section` 28 to 44, `text-banner` 36 to 68, `text-6xl` one big figure. They follow the width of the block. Website only: `text-headline` 30 to 48, `text-hero` 40 to 68. `font-mono` for commands, versions and code |
| Weight | `font-normal` `font-medium` `font-semibold` |
| Motion | `duration-(--duration-fast)` 120ms, `duration-(--duration-base)` 180ms, `duration-(--duration-slow)` 240ms, with `ease-standard`. Every transition names one of them, because that is how reduced motion works. Components from Spartan keep their own easing |
| Icons | `icon-4`, `icon-5` for size and `icon-muted-foreground`, `icon-danger` for colour, on `<ng-icon>` (its own styles win over `size-*` and `text-*`) |

Spacing: 4, 8, 12, 16, 20, 24, 32, 48, 64px. Controls are 32 or 36px high and at least
44px on touch (`pointer-coarse:min-h-11`). Buttons also come in 24 and 40px for tight rows and large actions. Plain buttons need `cursor-pointer`. The website also uses 96 and 128px between sections. Icons: Lucide, 16 or 20px, 1.5px stroke.

No raw hex/rgb/oklch colors, no arbitrary pixel spacing, no `dark:` color
overrides (dark mode works by swapping tokens).

## Never
- Gradients, glows, glass blur, noise, or coloured washes as decoration. (Only the website has some, `site-glow` and `site-arcs`, and marketing blocks have their scenes and raised buttons.)
- ALL-CAPS tracked labels, one coloured word in a heading, `01 / 02` markers for things that
  are not a sequence, `→` on buttons or links, details joined with ` · `.
- Entrance animations in components and blocks, or cards that lift on hover. (The website has a little more, in
  `styles.css`: the introduction arrives once, sections and stages rise with the scroll, and the small scenes of the homepage play once
  when seen and again under the pointer. Off for reduced motion.)
- Content that jumps. Selecting, filtering, sorting or paging must not move or resize anything
  the user did not act on: reserve the space, or swap content in place.
- A flash on refresh. The first paint already has the visitor's mode, theme and saved choices. Never show light first and
  then dark, or a default first and then what was saved. The server does not know the visitor, so a prerendered page has no
  `light` or `dark` of its own (`ThemeService.known` is false there): leave the value out, let CSS decide with `.dark`, or
  set it in the inline script of `index.html`, as `data-docs-sidebar` does for a hidden docs sidebar. After changing anything that depends on the mode or on storage, refresh the
  page in dark mode with a saved choice. `npm run check:browser` looks for this too.
- Rows of identical rounded cards. Group related items in one panel with dividers. (Only the
  website's galleries of components and blocks may frame each preview.)
- Status by colour alone: always add an icon or words.
- Emoji as icons, "Acme", lorem ipsum, invented testimonials, logos or user counts.
- Pictures of controls that look usable. A block on a page works, or it is clearly a small picture that links to it.
- Vague copy. Buttons say what happens ("Invite member"), errors say how to fix it, and
  empty states offer the next action.

## File layout
```
projects/ui/src/lib/<name>.ts                       small reusable pieces (prefix: arc-, MIT)
projects/ui/src/styles/tokens.css                   shared design tokens
projects/blocks/src/lib/<block>/<block>.ts          one block per folder
projects/blocks/src/lib/<block>/<block>.spec.ts     its tests
projects/blocks/src/lib/<block>/block.json          block metadata, and the components and packages it imports
projects/docs/src/app/                              demo & documentation site
projects/registry/                                  registry JSON builder
projects/cli/                                       `npx arc-ng` CLI
projects/mcp/                                       MCP server
```
Selector `arc-<name>`, class `Arc<Name>`.

## Every block must have
1. A JSDoc on the class with a copy-pasteable `@example`.
2. A one-line JSDoc on every input/model/output.
3. Data passed in via inputs (no fetching, no services inside blocks).
4. An `@empty` / empty state and sensible defaults.
5. Motion only where something changed (opened, moved, confirmed, updated). One memorable
   detail per block; everything else stays quiet.
6. Accessibility: semantic elements, visible `focus-visible:ring-2 ring-ring`, WCAG AA contrast,
   keyboard support, `aria-*` where meaning is visual only (e.g. color deltas).
7. Works at 390px wide and in dark mode.

## Workflow
1. Restate the block's inputs/outputs as a TypeScript interface first.
2. Write the block.
3. Add it to the website with realistic data. "Add something" in `ARCHITECTURE.md` lists the files.
4. Run `npm run build` and `npm test`, and fix every error before replying.
