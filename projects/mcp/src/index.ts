#!/usr/bin/env node
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { LICENSE_PRODUCT_IDS, validateLicenseKey, type LicenseCheck } from './license.js';

export const MCP_SERVER_NAME = 'arc-ng';
/** Read from the package, so a release cannot forget it. */
export const MCP_SERVER_VERSION = (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;

interface RegistryFile {
  readonly path: string;
  readonly content: string;
}

interface RegistryIndexBlock {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly tier: 'free' | 'pro';
  readonly category: string;
  readonly preview: string;
  readonly dependencies: {
    readonly npm: readonly string[];
    readonly ui: readonly string[];
  };
}

interface PublicTemplateMeta {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly route: string;
  readonly blocks: readonly string[];
  readonly wiring: string;
}

interface ComponentMeta {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly category: string;
}

interface RegistryIndex {
  readonly generatedAt: string;
  /** Supported version range per npm package. */
  readonly npmVersions: Readonly<Record<string, string>>;
  readonly blocks: readonly RegistryIndexBlock[];
  /** Missing in a registry folder made by version 0.2.2 or older. */
  readonly components?: readonly ComponentMeta[];
  readonly templates: readonly PublicTemplateMeta[];
}

interface BlockRegistryEntry extends RegistryIndexBlock {
  readonly example: string;
  readonly api: readonly {
    readonly name: string;
    readonly kind: 'input' | 'model' | 'output';
    readonly required: boolean;
    readonly type: string;
    readonly defaultValue?: string;
    readonly description: string;
  }[];
  readonly files: readonly RegistryFile[];
}

interface UiRegistryEntry {
  readonly name: string;
  readonly kind: 'primitive' | 'helm';
  readonly files: readonly RegistryFile[];
  readonly uiDependencies: readonly string[];
  readonly npmDependencies: readonly string[];
}

/** A block or a component, as agents see it in lists. */
interface CatalogItem extends ComponentMeta {
  readonly kind: 'block' | 'component';
  readonly tier: 'free' | 'pro';
}

interface TokensRegistry {
  readonly spartanPresetImport: string;
  readonly tokensCss: string;
  readonly fullTokensCss: string;
  readonly baseCss: string;
}

interface TemplateRegistryEntry {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly route: string;
  readonly blocks: readonly string[];
  readonly wiring: string;
  readonly file: string;
  readonly source: string;
}

/** Other names people use for a component or a block. */
const SEARCH_SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  dashboard: ['stats-overview', 'area-chart-card', 'activity-feed', 'data-table'],
  onboarding: ['multi-step-form'],
  sign: ['auth-screens'],
  signin: ['auth-screens'],
  register: ['auth-screens'],
  notification: ['activity-feed', 'top-bar'],
  plan: ['pricing-picker'],
  subscription: ['pricing-picker'],
  kpi: ['stats-overview', 'stats', 'overview', 'metric', 'revenue', 'sparkline'],
  metric: ['stats', 'overview', 'kpi', 'analytics'],
  table: ['data-table', 'grid', 'rows', 'sort', 'filter', 'pagination', 'team'],
  grid: ['data-table', 'kanban', 'pricing'],
  chart: ['area-chart-card', 'bar-chart-card', 'analytics', 'trend', 'graph'],
  graph: ['area-chart-card', 'bar-chart-card', 'chart'],
  nav: ['sidebar-nav', 'top-bar', 'navigation', 'menu'],
  sidebar: ['sidebar-nav', 'drawer', 'navigation'],
  command: ['top-bar', 'palette', 'cmdk', 'search'],
  cmdk: ['top-bar', 'command', 'palette'],
  feed: ['activity-feed', 'timeline', 'audit', 'events'],
  timeline: ['activity-feed', 'feed', 'events'],
  wizard: ['multi-step-form', 'stepper', 'onboarding'],
  stepper: ['multi-step-form', 'wizard'],
  settings: ['settings-sections', 'profile', 'billing', 'danger'],
  pricing: ['pricing-picker', 'plans', 'subscription', 'billing'],
  billing: ['pricing-picker', 'settings-sections', 'plans'],
  empty: ['empty-states', 'blank', 'offline', 'error'],
  kanban: ['kanban-board', 'drag', 'pipeline', 'sprint', 'board'],
  drag: ['kanban-board', 'file-upload', 'drop'],
  calendar: ['date-range-picker'],
  date: ['date-range-picker', 'calendar'],
  upload: ['file-upload', 'dropzone', 'attachment', 'file'],
  file: ['file-upload', 'upload'],
  auth: ['auth-screens', 'login', 'signin', 'signup', 'reset', 'password'],
  login: ['auth-screens', 'sign-in', 'auth'],
  signup: ['auth-screens', 'register', 'auth'],
  team: ['team-members', 'roles', 'invite', 'members'],
  members: ['team-members', 'users', 'roles'],
  invite: ['team-members', 'settings-sections'],
  chat: ['chat-panel', 'message-list', 'prompt-input', 'conversation', 'assistant'],
  chatbot: ['chat-panel', 'message-list', 'prompt-input', 'assistant'],
  assistant: ['chat-panel', 'message-list', 'prompt-input'],
  composer: ['prompt-input'],
  prompt: ['prompt-input', 'suggested-prompts'],
  markdown: ['chat-panel'],
  tool: ['agent-steps'],
  approval: ['agent-steps'],
  feedback: ['message-actions'],
  token: ['usage-meter'],
  tokens: ['usage-meter'],
  quota: ['usage-meter'],
};

/** Other names people use for a component. */
const COMPONENT_NAMES: Readonly<Record<string, readonly string[]>> = {
  modal: ['dialog'],
  confirm: ['alert-dialog', 'dialog'],
  confirmation: ['alert-dialog', 'dialog'],
  lightbox: ['dialog'],
  toast: ['sonner'],
  snackbar: ['sonner'],
  message: ['sonner', 'alert'],
  notification: ['sonner'],
  dropdown: ['dropdown-menu', 'select'],
  menu: ['dropdown-menu'],
  combobox: ['combobox', 'select'],
  autocomplete: ['combobox', 'command'],
  palette: ['command'],
  cmdk: ['command'],
  spotlight: ['command'],
  picklist: ['select'],
  toggle: ['switch'],
  radio: ['radio-group'],
  tick: ['checkbox'],
  drawer: ['sheet'],
  offcanvas: ['sheet'],
  banner: ['alert'],
  callout: ['alert'],
  warning: ['alert'],
  progressbar: ['progress'],
  meter: ['progress'],
  accordion: ['accordion', 'collapsible'],
  faq: ['accordion'],
  expand: ['collapsible', 'accordion'],
  breadcrumbs: ['breadcrumb'],
  crumbs: ['breadcrumb'],
  paginator: ['pagination'],
  pager: ['pagination'],
  paging: ['pagination'],
  number: ['number-input'],
  spinbutton: ['number-input'],
  quantity: ['number-input'],
  otp: ['input-otp'],
  code: ['input-otp'],
  pin: ['input-otp'],
  disclosure: ['collapsible'],
  validation: ['field'],
  error: ['field'],
  textbox: ['input'],
  textfield: ['input'],
  text: ['input', 'textarea'],
  multiline: ['textarea'],
  range: ['slider', 'date-picker'],
  date: ['date-picker', 'calendar'],
  datepicker: ['date-picker'],
  table: ['table'],
  tag: ['badge'],
  tags: ['tag-input'],
  chip: ['badge'],
  chips: ['tag-input'],
  histogram: ['range-histogram'],
  distribution: ['range-histogram'],
  compare: ['compare'],
  before: ['compare'],
  after: ['compare'],
  diff: ['diff-text'],
  changes: ['diff-text'],
  steps: ['stepper'],
  stepper: ['stepper'],
  wizard: ['stepper'],
  timeline: ['stepper'],
  pill: ['badge'],
  status: ['badge'],
  spinner: ['skeleton'],
  loader: ['skeleton', 'progress'],
  loading: ['skeleton'],
  placeholder: ['skeleton'],
  shimmer: ['skeleton'],
  hint: ['tooltip'],
  popup: ['popover', 'dialog'],
  flyout: ['popover', 'sheet'],
  divider: ['separator'],
  line: ['separator'],
  panel: ['card'],
  tile: ['card'],
  box: ['card'],
  picture: ['avatar'],
  photo: ['avatar'],
  clipboard: ['copy-button'],
  cta: ['button'],
  counter: ['count-up'],
  percentage: ['metric-delta'],
  change: ['metric-delta'],
  chart: ['sparkline'],
  trend: ['sparkline'],
};

/** Words that say nothing about which block fits. */
const FILLER_WORDS: ReadonlySet<string> = new Set(
  'a an the i we my our me it its is are be in on of to for from with without and or by at as up that this some need want add show page screen app block component when one small'.split(' '),
);

const DESIGN_TOKEN_TABLE = `# Arc-NG Design Tokens & Usage Rules

| Use | Utilities |
|---|---|
| Surfaces | \`bg-background\`, \`bg-card\`, \`bg-popover\`, \`bg-muted\` |
| Under the pointer | \`hover:bg-hover\`, on any surface. It is see-through, so not for something that floats above text |
| Behind a dialog or drawer | \`bg-overlay\`, dims the page |
| Selected or pressed | \`bg-accent\`, \`active:bg-accent\` |
| Text | \`text-foreground\`, \`text-muted-foreground\`, \`text-card-foreground\`, \`text-popover-foreground\` |
| Current item or next action | \`bg-primary\`, \`hover:bg-primary-hover\`, \`text-primary\` |
| Brand, only in marketing blocks | \`bg-brand\`, \`hover:bg-brand-hover\`, \`text-brand-foreground\`, \`text-brand\`, \`bg-brand-soft\`, \`scene-sky\`, \`scene-world\`, \`scene-lit\`, \`raised-brand\`, \`raised-ink\` |
| Status | \`text-success\`, \`bg-success-soft\`, \`text-warning\`, \`bg-warning-soft\`, \`text-danger\`, \`bg-danger-soft\` |
| Charts | \`--chart-1\` .. \`--chart-6\` in order (use via \`var(--chart-N)\`), \`--chart-past\` for the previous period |
| Lines | \`border border-border\` separates, \`border-outline\` for buttons, \`border-input\` for fields, \`ring-ring\` for focus |
| Shape | \`rounded-sm\` 6px, \`rounded-md\` 8px controls, \`rounded-lg\` 12px cards and menus, \`rounded-xl\` 16px dialogs |
| Type | \`text-sm\` interface, \`text-base\` reading, \`text-title\` 20px, \`text-figure\` 28px key figures, \`text-display\` 40px |
| Icons | \`icon-4\` or \`icon-5\` for size and \`icon-muted-foreground\`, \`icon-success\` for colour, on \`<ng-icon>\` |
| Elevation | \`shadow-popover\` menus and tooltips, \`shadow-dialog\` dialogs; cards use \`border border-border shadow-panel\`, a light top line seen only in dark mode |
| Motion | \`duration-(--duration-fast)\`, \`-base\` or \`-slow\`, with \`ease-standard\`; only where something changed |

Rules:
- Always name the border colour (\`border border-border\`, \`divide-y divide-border\`). The tokens file sets no global styles, so a plain \`border\` takes the text colour.
- Add \`cursor-pointer\` to your own buttons.
- Never use raw hex, rgb, or oklch colors inside components.
- Never use \`dark:\` color overrides — dark mode swaps tokens via \`.dark\` on \`document.documentElement\`.
- Always toggle \`.dark\` on \`document.documentElement\` so CDK overlay portals inherit dark-mode tokens.
`;

function resolveWorkspacePaths(): {
  root: string;
  publicRegistryDir: string;
  privateRegistryDir: string;
  guidePath: string;
} {
  const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const defaultRoot = resolve(pkgRoot, '..', '..');

  const bundledRegistry = join(pkgRoot, 'registry-public');
  const publicRegistryDir = process.env['ARC_NG_REGISTRY']
    ? resolve(process.env['ARC_NG_REGISTRY'])
    : existsSync(join(bundledRegistry, 'index.json'))
      ? bundledRegistry
      : join(defaultRoot, 'registry', 'public');

  const privateRegistryDir = process.env['ARC_NG_PRIVATE_REGISTRY']
    ? resolve(process.env['ARC_NG_PRIVATE_REGISTRY'])
    : join(defaultRoot, 'registry', 'private');

  return { root: defaultRoot, publicRegistryDir, privateRegistryDir, guidePath: join(pkgRoot, 'guide.md') };
}

function readJsonFile<T>(filePath: string): T {
  return JSON.parse(readFileSync(filePath, 'utf8')) as T;
}

const licenseCache = new Map<string, LicenseCheck>();

async function validateProLicense(): Promise<LicenseCheck> {
  const key = process.env['ARC_NG_LICENSE_KEY']?.trim();
  if (!key) {
    return {
      valid: false,
      error:
        LICENSE_PRODUCT_IDS.length === 0
          ? 'Pro is not on sale yet. Use list_blocks with tier "free" to find one that can be added now.'
          : 'Pro block access requires a valid Lemon Squeezy license key in ARC_NG_LICENSE_KEY.',
    };
  }
  const cached = licenseCache.get(key);
  if (cached) return cached;
  const result = await validateLicenseKey(key);
  if (result.valid) licenseCache.set(key, result);
  return result;
}

function resolveUiDependencies(
  registryDir: string,
  initial: readonly string[],
): UiRegistryEntry[] {
  const map = new Map<string, UiRegistryEntry>();
  const queue = [...initial];
  while (queue.length > 0) {
    const name = queue.shift()!;
    if (map.has(name)) continue;
    const p = join(registryDir, 'ui', `${name}.json`);
    if (!existsSync(p)) continue;
    const entry = readJsonFile<UiRegistryEntry>(p);
    map.set(name, entry);
    for (const dep of entry.uiDependencies) {
      if (!map.has(dep)) queue.push(dep);
    }
  }
  return [...map.values()];
}

const singular = (word: string): string => (word.length > 3 && /[^su]s$/.test(word) ? word.slice(0, -1) : word);
const wordsOf = (text: string): string[] => (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(singular);

/** Whole words only: "in" must not match "pricing". Long words also match longer forms, as in "analytic" and "analytics". */
function mentions(text: string, term: string): boolean {
  const words = wordsOf(text);
  return wordsOf(term).every((part) => words.some((word) => word === part || (part.length > 3 && word.startsWith(part))));
}

function catalogOf(index: RegistryIndex): CatalogItem[] {
  return [
    ...index.blocks.map(({ name, title, description, category, tier }) => ({ kind: 'block' as const, name, title, description, category, tier })),
    ...(index.components ?? []).map(({ name, title, description, category }) => ({ kind: 'component' as const, name, title, description, category, tier: 'free' as const })),
  ];
}

/** What a list says about an item, and whether it can be added today. */
function summaryOf({ kind, name, title, tier, category, description }: CatalogItem) {
  const later = tier === 'pro' && LICENSE_PRODUCT_IDS.length === 0;
  return { kind, name, title, tier, category, description, ...(later ? { availability: 'Not available yet' } : {}) };
}

/** Points for the best place where an item mentions the term. */
function pointsFor(item: CatalogItem, term: string): number {
  if (mentions(item.name, term)) return 5;
  if (mentions(item.title, term)) return 4;
  if (mentions(item.category, term)) return item.kind === 'component' ? 1 : 3;
  return mentions(item.description, term) ? 2 : 0;
}

function rankItems(items: readonly CatalogItem[], query: string) {
  const asked = [...new Set(wordsOf(query).filter((word) => word.length > 1 && !FILLER_WORDS.has(word)))];
  return items
    .map((item) => {
      const matched: string[] = [];
      let score = 0;
      const add = (term: string, points: number): void => {
        if (!points) return;
        score += points;
        matched.push(term);
      };
      for (const word of asked) add(word, pointsFor(item, word));
      // Other names for the same thing count for less than the words that were asked for.
      const related = new Set(asked.flatMap((word) => SEARCH_SYNONYMS[word] ?? []).filter((term) => !asked.includes(term)));
      if (item.kind === 'block') for (const term of related) add(term, pointsFor(item, term) / 2);
      if (asked.some((word) => COMPONENT_NAMES[word]?.includes(item.name))) add(item.name, 4.5);
      // The whole name was asked for, as in "date picker". Counts for less when more was asked, as in "kpi cards".
      const whole = [item.name, item.title].map(wordsOf).filter((name) => name.every((word) => asked.includes(word)));
      if (whole.length) score += (4 * Math.max(...whole.map((name) => name.length))) / asked.length;
      // Of two that fit equally well, the one that can be added now comes first.
      if (score > 0 && item.tier === 'free') score += 0.5;
      return { item, score, matched: [...new Set(matched)] };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
}

/** Names a person may have meant: what search finds, or a name that is spelled almost the same. */
function closestNames(items: readonly CatalogItem[], name: string): string[] {
  const distance = (a: string, b: string): number => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  };
  const slug = name.trim().toLowerCase().replace(/^(?:arc|hlm)-/, '').replace(/[\s_]+/g, '-');
  const alike = items.filter((item) => distance(item.name, slug) <= 2).sort((a, b) => distance(a.name, slug) - distance(b.name, slug));
  return [...new Set([...alike, ...rankItems(items, slug).map((result) => result.item)].map((item) => item.name))].slice(0, 3);
}

/** One entry per directive or component of a file: its selector and its inputs and outputs. */
function componentParts(files: readonly RegistryFile[]) {
  return files.flatMap(({ content }) =>
    content.split(/^(?=@(?:Component|Directive)\()/m).slice(1).flatMap((part) => {
      const selector = part.match(/selector:\s*'([^']+)'/)?.[1];
      if (!selector) return [];
      // Templates use the alias when there is one, as in `input('', { alias: 'class' })`.
      const own = [...part.matchAll(/^  (?:public )?readonly (\w+)(?:: [^=;]+)? = (input|model|output)\b([\s\S]*?\));$/gm)].map(
        ([, name, kind, rest]) => ({ name: rest.match(/\balias:\s*'([^']+)'/)?.[1] ?? name, kind }),
      );
      // Inputs and outputs of the Spartan directives below it, as "inner: name" or "name".
      const host = part.match(/hostDirectives:\s*\[([\s\S]*?)^  \]/m)?.[1] ?? part.match(/hostDirectives:\s*\[(.*?)\],?$/m)?.[1] ?? '';
      const passed = [...host.matchAll(/(input|output)s:\s*\[([^\]]*)\]/g)].flatMap(([, kind, list]) =>
        [...list.matchAll(/'([^']+)'/g)].map(([, entry]) => ({ name: entry.split(':').at(-1)!.trim(), kind })),
      );
      const members = [...own, ...passed].filter(({ name }) => !name.startsWith('_'));
      return [{ selector, inputs: members.filter((m) => m.kind !== 'output').map((m) => m.name), outputs: members.filter((m) => m.kind === 'output').map((m) => m.name) }];
    }),
  );
}

const INSTALL_NOTE =
  'Run "npx arc-ng init" once before the first block or component. The command copies these files to src/app/blocks and src/app/ui, points their @arc-ng/ui imports there, and installs the npm packages. @arc-ng/ui is not on npm, so do not install it or copy the files by hand.';

export function createMcpServer(): McpServer {
  const { publicRegistryDir, privateRegistryDir, guidePath } = resolveWorkspacePaths();
  const registryDir = publicRegistryDir;
  const server = new McpServer({
    name: MCP_SERVER_NAME,
    version: MCP_SERVER_VERSION,
  });

  // Resource 1: conventions
  server.registerResource(
    'conventions',
    'arc-ng://conventions',
    {
      title: 'Arc-NG guide for agents',
      description: 'How to add Arc-NG to an app and write screens that match it.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: readFileSync(guidePath, 'utf8'),
        },
      ],
    }),
  );

  // Resource 2: tokens
  server.registerResource(
    'tokens',
    'arc-ng://tokens',
    {
      title: 'Arc-NG Design Tokens',
      description: 'Tailwind v4 CSS custom properties and motion tokens.',
      mimeType: 'text/css',
    },
    async (uri) => {
      const tokens = readJsonFile<TokensRegistry>(join(registryDir, 'tokens.json'));
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/css',
            text: tokens.fullTokensCss,
          },
        ],
      };
    },
  );

  // Tool 1: list_blocks
  server.registerTool(
    'list_blocks',
    {
      title: 'List Arc-NG blocks and components',
      description: 'List every Arc-NG block (a finished part of a screen) and component (a button, dialog, select and so on). Filter by kind, category or tier.',
      inputSchema: {
        kind: z.enum(['block', 'component']).optional().describe('Optional: only blocks or only components.'),
        category: z.string().optional().describe('Optional category. Blocks: ai, analytics, data, forms, navigation and more. Components: actions, forms, overlays, navigation, data display.'),
        tier: z.enum(['free', 'pro']).optional().describe('Optional tier filter: free or pro.'),
      },
    },
    async ({ kind, category, tier }) => {
      const index = readJsonFile<RegistryIndex>(join(registryDir, 'index.json'));
      const filtered = catalogOf(index).filter((b) => {
        if (kind && b.kind !== kind) return false;
        if (category && b.category.toLowerCase() !== category.toLowerCase()) return false;
        if (tier && b.tier !== tier) return false;
        return true;
      });
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              filtered.map(summaryOf),
              null,
              2,
            ),
          },
        ],
      };
    },
  );

  // Tool 2: search_blocks
  server.registerTool(
    'search_blocks',
    {
      title: 'Search Arc-NG blocks and components',
      description: 'Find the Arc-NG blocks and components that fit a need described in plain words, best first.',
      inputSchema: {
        query: z.string().min(1).describe('Description of the UI need (e.g. "sign in form", "modal", "date range").'),
      },
    },
    async ({ query }) => {
      const index = readJsonFile<RegistryIndex>(join(registryDir, 'index.json'));
      const matches = rankItems(catalogOf(index), query).slice(0, 6);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              matches.map((m) => ({ ...summaryOf(m.item), score: m.score, matchedTerms: m.matched })),
              null,
              2,
            ),
          },
        ],
      };
    },
  );

  // Tool 3: get_block
  server.registerTool(
    'get_block',
    {
      title: 'Get an Arc-NG block or component',
      description: 'Read the install command, imports, API, example and dependencies of one block or component. Returns a concise summary by default; pass include "source" for its source files or "all" to include dependent UI component files. Pro blocks require ARC_NG_LICENSE_KEY.',
      inputSchema: {
        name: z.string().min(1).describe('Name of a block or component (e.g. stats-overview, dialog).'),
        include: z
          .enum(['summary', 'source', 'all'])
          .optional()
          .describe('What to return: "summary" (default: install command, API, imports, parts and example, under 2,500 tokens), "source" (adds own source files), or "all" (also adds dependent UI component files).'),
      },
    },
    async ({ name, include }) => {
      const mode = include ?? 'summary';
      const index = readJsonFile<RegistryIndex>(join(publicRegistryDir, 'index.json'));
      const component = index.components?.find((item) => item.name === name);
      if (component) {
        const entry = readJsonFile<UiRegistryEntry>(join(publicRegistryDir, 'ui', `${component.name}.json`));
        const everything = resolveUiDependencies(publicRegistryDir, [component.name]);
        const sources = entry.files.map((file) => file.content).join('\n');
        const details = {
          ...summaryOf({ ...component, kind: 'component', tier: 'free' }),
          install: { command: `npx arc-ng add ${component.name}`, note: INSTALL_NOTE },
          /** What to list in the `imports` of an Angular component. */
          imports: [...sources.matchAll(/^export (?:const (\w+Imports)\b|class (Arc\w+))/gm)].map((match) => match[1] ?? match[2]),
          importFrom: 'src/app/ui',
          docs: `https://arc-ng.pages.dev/components/${component.name}.md`,
          docsNote: 'The page has working examples, the meaning of each input, and keyboard keys. Read it before using the component.',
          parts: componentParts(entry.files),
          dependencies: { npm: entry.npmDependencies, ui: entry.uiDependencies },
          npmPackages: Object.fromEntries(everything.flatMap((item) => item.npmDependencies).map((pkg) => [pkg, index.npmVersions[pkg] ?? '*'])),
          ...(mode === 'source' || mode === 'all'
            ? { files: entry.files }
            : { sourceNote: 'Call get_block with include: "source" to read the source files.' }),
        };
        return { content: [{ type: 'text', text: JSON.stringify(details, null, 2) }] };
      }

      const meta = index.blocks.find((b) => b.name === name);
      if (!meta) {
        const close = closestNames(catalogOf(index), name);
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `There is no block or component named "${name}". ${close.length ? `Closest: ${close.join(', ')}.` : 'Call list_blocks to see them all.'}`,
            },
          ],
        };
      }

      let blockPath = join(publicRegistryDir, `${name}.json`);
      if (meta.tier === 'pro') {
        const check = await validateProLicense();
        if (!check.valid) {
          return {
            isError: true,
            content: [
              {
                type: 'text',
                text: `"${meta.name}" is a Pro block. ${check.error}`,
              },
            ],
          };
        }
        blockPath = join(privateRegistryDir, `${name}.json`);
        if (!existsSync(blockPath)) {
          return {
            isError: true,
            content: [
              {
                type: 'text',
                text: `Pro block "${meta.name}" is not available in private registry "${privateRegistryDir}".`,
              },
            ],
          };
        }
      } else if (!existsSync(blockPath)) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Block "${name}" source file is missing from the public registry.` }],
        };
      }

      const block = readJsonFile<BlockRegistryEntry>(blockPath);
      const uiDependencies = resolveUiDependencies(publicRegistryDir, block.dependencies.ui);
      const npmNames = [
        ...block.dependencies.npm,
        ...uiDependencies.flatMap((entry) => entry.npmDependencies),
      ];
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                name: block.name,
                title: block.title,
                description: block.description,
                tier: block.tier,
                category: block.category,
                install: {
                  command: `npx arc-ng add ${block.name}`,
                  note: INSTALL_NOTE,
                },
                docs: `https://arc-ng.pages.dev/blocks/${block.name}.md`,
                example: block.example,
                api: block.api,
                dependencies: block.dependencies,
                /** Everything to install, including what the UI files need. */
                npmPackages: Object.fromEntries(
                  npmNames.map((name) => [name, index.npmVersions[name] ?? '*']),
                ),
                ...(mode === 'summary'
                  ? { sourceNote: 'Call get_block with include: "source" for the block source, or include: "all" for its UI component files too.' }
                  : { files: block.files }),
                ...(mode === 'all'
                  ? {
                      uiFiles: uiDependencies.map((u) => ({
                        name: u.name,
                        kind: u.kind,
                        files: u.files,
                      })),
                    }
                  : {}),
              },
              null,
              2,
            ),
          },
        ],
      };
    },
  );

  // Tool 4: get_design_tokens
  server.registerTool(
    'get_design_tokens',
    {
      title: 'Get Arc-NG Design Tokens',
      description: 'Return the design token utility reference table, usage rules, and Tailwind v4 CSS tokens.',
    },
    async () => {
      const tokens = readJsonFile<TokensRegistry>(join(registryDir, 'tokens.json'));
      return {
        content: [
          {
            type: 'text',
            text: `${DESIGN_TOKEN_TABLE}\n## tokens.css (standalone)\n\`\`\`css\n${tokens.tokensCss}\n\`\`\`\n\n## base.css (optional page styles for a new app)\n\`\`\`css\n${tokens.baseCss}\n\`\`\``,
          },
        ],
      };
    },
  );

  // Tool 5: get_conventions
  server.registerTool(
    'get_conventions',
    {
      title: 'Get Arc-NG Conventions',
      description: 'Read this before writing screens with Arc-NG: how to add blocks and components, and the rules for Angular, design, accessibility and words.',
    },
    async () => ({
      content: [
        {
          type: 'text',
          text: readFileSync(guidePath, 'utf8'),
        },
      ],
    }),
  );

  // Tool 6: get_template
  server.registerTool(
    'get_template',
    {
      title: 'Get Arc-NG Template',
      description: 'Inspect which blocks a full-page template composes and how they are wired together. Full template source requires ARC_NG_LICENSE_KEY.',
      inputSchema: {
        name: z.string().min(1).describe('Template slug: saas-admin, analytics, or crm.'),
      },
    },
    async ({ name }) => {
      const index = readJsonFile<RegistryIndex>(join(publicRegistryDir, 'index.json'));
      const found = index.templates.find((t) => t.name === name);
      if (!found) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Template "${name}" not found. Available templates: ${index.templates.map((t) => t.name).join(', ')}.`,
            },
          ],
        };
      }
      const check = await validateProLicense();
      let source: string | undefined;
      if (check.valid) {
        const privateTemplatesPath = join(privateRegistryDir, 'templates.json');
        if (existsSync(privateTemplatesPath)) {
          const privTemplates = readJsonFile<TemplateRegistryEntry[]>(privateTemplatesPath);
          source = privTemplates.find((t) => t.name === name)?.source;
        }
      }
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                name: found.name,
                title: found.title,
                description: found.description,
                route: found.route,
                blocks: found.blocks,
                wiring: found.wiring,
                ...(source
                  ? { source }
                  : {
                      note:
                        LICENSE_PRODUCT_IDS.length === 0
                          ? 'The source of this template is part of Pro, which is not on sale yet.'
                          : 'Full template source requires a valid Pro ARC_NG_LICENSE_KEY and private registry access.',
                    }),
              },
              null,
              2,
            ),
          },
        ],
      };
    },
  );

  return server;
}

export async function startMcpServer(): Promise<void> {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`${MCP_SERVER_NAME} MCP server v${MCP_SERVER_VERSION} running on stdio.`);
}

function isEntrypoint(): boolean {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
  }
}

if (isEntrypoint()) {
  startMcpServer().catch((err) => {
    console.error('Fatal MCP server error:', err);
    process.exit(1);
  });
}
