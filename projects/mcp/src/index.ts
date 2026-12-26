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

interface RegistryIndex {
  readonly generatedAt: string;
  /** Supported version range per npm package. */
  readonly npmVersions: Readonly<Record<string, string>>;
  readonly blocks: readonly RegistryIndexBlock[];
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

const SEARCH_SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  dashboard: ['stats-overview', 'area-chart-card', 'activity-feed', 'data-table'],
  onboarding: ['multi-step-form'],
  sign: ['auth-screens'],
  signin: ['auth-screens'],
  register: ['auth-screens'],
  notification: ['activity-feed', 'top-bar'],
  plan: ['pricing-picker'],
  subscription: ['pricing-picker'],
  kpi: ['stats', 'overview', 'metric', 'revenue', 'sparkline'],
  metric: ['stats', 'overview', 'kpi', 'analytics'],
  table: ['data-table', 'grid', 'rows', 'sort', 'filter', 'pagination', 'team'],
  grid: ['data-table', 'kanban', 'pricing'],
  chart: ['area-chart-card', 'bar-chart-card', 'analytics', 'trend', 'graph'],
  graph: ['area-chart-card', 'bar-chart-card', 'chart'],
  nav: ['sidebar-nav', 'top-bar', 'navigation', 'menu'],
  sidebar: ['sidebar-nav', 'drawer', 'navigation'],
  drawer: ['sidebar-nav', 'mobile'],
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
  calendar: ['date-range-picker', 'date', 'range', 'picker'],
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

/** Words that say nothing about which block fits. */
const FILLER_WORDS: ReadonlySet<string> = new Set(
  'a an the i we my our me it its is are be in on of to for from with without and or by at as up that this some need want add show page screen app block component'.split(' '),
);

const DESIGN_TOKEN_TABLE = `# Arc-NG Design Tokens & Usage Rules

| Use | Utilities |
|---|---|
| Surfaces | \`bg-background\`, \`bg-card\`, \`bg-popover\`, \`bg-muted\`; \`bg-accent\` is a neutral highlight |
| Text | \`text-foreground\`, \`text-muted-foreground\`, \`text-card-foreground\`, \`text-popover-foreground\` |
| Current item or next action | \`bg-primary\`, \`hover:bg-primary-hover\`, \`text-primary\` |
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
  agentsPath: string;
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

  const bundledAgents = join(pkgRoot, 'assets', 'AGENTS.md');
  const agentsPath = existsSync(bundledAgents) ? bundledAgents : join(defaultRoot, 'AGENTS.md');

  return { root: defaultRoot, publicRegistryDir, privateRegistryDir, agentsPath };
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

function rankBlocks(blocks: readonly RegistryIndexBlock[], query: string) {
  const rawTokens = wordsOf(query).filter((word) => word.length > 1 && !FILLER_WORDS.has(word));
  const expanded = new Set<string>(rawTokens);
  for (const token of rawTokens) {
    for (const syn of SEARCH_SYNONYMS[token] ?? []) {
      expanded.add(syn);
    }
  }

  return blocks
    .map((block) => {
      let score = 0;
      const matched: string[] = [];
      for (const term of expanded) {
        if (mentions(block.name, term)) {
          score += 5;
          matched.push(term);
        } else if (mentions(block.title, term)) {
          score += 4;
          matched.push(term);
        } else if (mentions(block.category, term)) {
          score += 3;
          matched.push(term);
        } else if (mentions(block.description, term)) {
          score += 2;
          matched.push(term);
        }
      }
      return { block, score, matched: [...new Set(matched)] };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.block.name.localeCompare(b.block.name));
}

export function createMcpServer(): McpServer {
  const { publicRegistryDir, privateRegistryDir, agentsPath } = resolveWorkspacePaths();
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
      title: 'Arc-NG Coding Conventions',
      description: 'Rules and coding standards from AGENTS.md.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: existsSync(agentsPath) ? readFileSync(agentsPath, 'utf8') : 'AGENTS.md not found.',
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
      title: 'List Arc-NG Blocks',
      description: 'List available Arc-NG app blocks, optionally filtered by category or tier.',
      inputSchema: {
        category: z.string().optional().describe('Optional category filter (e.g. ai, analytics, data, forms, navigation).'),
        tier: z.enum(['free', 'pro']).optional().describe('Optional tier filter: free or pro.'),
      },
    },
    async ({ category, tier }) => {
      const index = readJsonFile<RegistryIndex>(join(registryDir, 'index.json'));
      const filtered = index.blocks.filter((b) => {
        if (category && b.category.toLowerCase() !== category.toLowerCase()) return false;
        if (tier && b.tier !== tier) return false;
        return true;
      });
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              filtered.map((b) => ({
                name: b.name,
                title: b.title,
                tier: b.tier,
                category: b.category,
                description: b.description,
              })),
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
      title: 'Search Arc-NG Blocks',
      description: 'Find the best matching Arc-NG blocks for a natural-language UI requirement.',
      inputSchema: {
        query: z.string().min(1).describe('Description of the UI need (e.g. "customer table with filters and bulk actions").'),
      },
    },
    async ({ query }) => {
      const index = readJsonFile<RegistryIndex>(join(registryDir, 'index.json'));
      const matches = rankBlocks(index.blocks, query).slice(0, 6);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              matches.map((m) => ({
                name: m.block.name,
                title: m.block.title,
                tier: m.block.tier,
                category: m.block.category,
                description: m.block.description,
                score: m.score,
                matchedTerms: m.matched,
              })),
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
      title: 'Get Arc-NG Block Source',
      description: 'Retrieve full source code, API documentation, usage example, and dependencies for a block, and the command that adds it to an app. Pro blocks require ARC_NG_LICENSE_KEY.',
      inputSchema: {
        name: z.string().min(1).describe('Block slug (e.g. stats-overview, data-table).'),
      },
    },
    async ({ name }) => {
      const index = readJsonFile<RegistryIndex>(join(publicRegistryDir, 'index.json'));
      const meta = index.blocks.find((b) => b.name === name);
      if (!meta) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Block "${name}" was not found. Call list_blocks to see available blocks.` }],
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
                  note: 'Run "npx arc-ng init" once before the first block. The command copies these files to src/app/blocks and src/app/ui, points their @arc-ng/ui imports there, and installs the npm packages. @arc-ng/ui is not on npm, so do not install it or copy the files by hand.',
                },
                example: block.example,
                api: block.api,
                dependencies: block.dependencies,
                /** Everything to install, including what the UI files need. */
                npmPackages: Object.fromEntries(
                  npmNames.map((name) => [name, index.npmVersions[name] ?? '*']),
                ),
                files: block.files,
                uiFiles: uiDependencies.map((u) => ({
                  name: u.name,
                  kind: u.kind,
                  files: u.files,
                })),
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
      description: 'Return the contents of AGENTS.md defining stack, design-token, and accessibility rules.',
    },
    async () => ({
      content: [
        {
          type: 'text',
          text: existsSync(agentsPath) ? readFileSync(agentsPath, 'utf8') : 'AGENTS.md not found.',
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
