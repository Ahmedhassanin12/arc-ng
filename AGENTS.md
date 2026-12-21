# Arc-NG — rules for AI agents

You are building blocks for Arc-NG, a premium Angular dashboard block library.
Read this file fully before writing code. `blocks/stats-overview` is the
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

## Design tokens (projects/ui/src/styles/tokens.css) — never hard-code values
| Use | Utilities |
|---|---|
| Surfaces | `bg-background` `bg-card` `bg-muted` `bg-accent` |
| Text | `text-foreground` `text-muted-foreground` `text-card-foreground` |
| Status | `text-success` `bg-success-soft` `text-warning` `bg-warning-soft` `text-danger` `bg-danger-soft` |
| Charts | `--chart-1` .. `--chart-5` (use via `var(--chart-N)`) |
| Lines | `border` (color comes from `--border`), `ring-ring` |
| Shape | `rounded-md` `rounded-lg` `rounded-xl` |
| Elevation | `shadow-card`, `hover:shadow-card-hover` |
| Motion | `duration-(--duration-fast|base|slow)` `ease-out` `ease-spring` |

No raw hex/rgb/oklch colors, no arbitrary pixel spacing, no `dark:` color
overrides (dark mode works by swapping tokens).

## File layout
```
projects/ui/src/lib/<name>.ts                       small reusable pieces (prefix: arc-, MIT)
projects/ui/src/styles/tokens.css                   shared design tokens
projects/blocks/src/lib/<block>/<block>.ts          one block per folder
projects/blocks/src/lib/<block>/block.json          block metadata (tier: free | pro)
projects/templates/src/lib/                         full pages built only from blocks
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
5. Entrance motion with `arc-rise`, staggered ~60ms per item.
6. Accessibility: semantic elements, visible `focus-visible:ring-2 ring-ring`,
   keyboard support, `aria-*` where meaning is visual only (e.g. color deltas).
7. Works at 390px wide and in dark mode.

## Workflow
1. Restate the block's inputs/outputs as a TypeScript interface first.
2. Write the block.
3. Add it to the demo in `projects/docs/src/app/app.ts` with realistic data.
4. Run `npm run build` — fix every error before replying.
