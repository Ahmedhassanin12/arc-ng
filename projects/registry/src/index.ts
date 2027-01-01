import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export type BlockTier = 'free' | 'pro';

export interface BlockManifest {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly tier: BlockTier;
  readonly category: string;
  readonly files: readonly string[];
  readonly uiDependencies: readonly string[];
  readonly npmDependencies: readonly string[];
}

export interface ApiMemberDoc {
  readonly name: string;
  readonly kind: 'input' | 'model' | 'output';
  readonly required: boolean;
  readonly type: string;
  readonly defaultValue?: string;
  readonly description: string;
}

export interface RegistryFile {
  readonly path: string;
  readonly content: string;
}

export interface RegistryEntry {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly tier: BlockTier;
  readonly category: string;
  readonly preview: string;
  readonly example: string;
  readonly api: readonly ApiMemberDoc[];
  readonly files: readonly RegistryFile[];
  readonly dependencies: {
    readonly npm: readonly string[];
    readonly ui: readonly string[];
  };
}

export interface PublicProBlockMeta {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly tier: 'pro';
  readonly category: string;
  readonly preview: string;
  readonly dependencies: {
    readonly npm: readonly string[];
    readonly ui: readonly string[];
  };
  readonly example: string;
  readonly api: readonly ApiMemberDoc[];
}

export interface PublicTemplateMeta {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly route: string;
  readonly blocks: readonly string[];
  readonly wiring: string;
}

interface PublicProMetadataFile {
  readonly blocks: readonly PublicProBlockMeta[];
  readonly templates: readonly PublicTemplateMeta[];
}

interface PrivateTemplateMeta extends PublicTemplateMeta {
  readonly file: string;
}

export interface UiRegistryEntry {
  readonly name: string;
  readonly kind: 'primitive' | 'helm';
  readonly files: readonly RegistryFile[];
  readonly uiDependencies: readonly string[];
  readonly npmDependencies: readonly string[];
}

export interface TokensRegistry {
  readonly spartanPresetImport: string;
  readonly tokensCss: string;
  readonly fullTokensCss: string;
  /** Optional page styles for an app that has none yet. */
  readonly baseCss: string;
}

export interface TemplateRegistryEntry extends PrivateTemplateMeta {
  readonly source: string;
}

export interface RegistryIndex {
  readonly generatedAt: string;
  /** Supported version range per npm package used anywhere in the registry. */
  readonly npmVersions: Readonly<Record<string, string>>;
  readonly blocks: readonly {
    readonly name: string;
    readonly title: string;
    readonly description: string;
    readonly tier: BlockTier;
    readonly category: string;
    readonly preview: string;
    readonly dependencies: {
      readonly npm: readonly string[];
      readonly ui: readonly string[];
    };
  }[];
  readonly ui: readonly {
    readonly name: string;
    readonly kind: 'primitive' | 'helm';
    readonly uiDependencies: readonly string[];
  }[];
  /** What each entry of `ui` is for. Text comes from the website. */
  readonly components: readonly ComponentMeta[];
  readonly templates: readonly PublicTemplateMeta[];
}

export interface ComponentMeta {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly category: string;
}

export interface RegistryCatalogBlock {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly tier: BlockTier;
  readonly category: string;
  readonly example: string;
  readonly api: readonly ApiMemberDoc[];
  readonly dependencies: {
    readonly npm: readonly string[];
    readonly ui: readonly string[];
  };
  readonly code: string | null;
}

export interface BuildRegistryResult {
  readonly publicDir: string;
  readonly privateDir: string | null;
  readonly freeBlockCount: number;
  readonly proBlockCount: number;
  readonly uiCount: number;
  readonly templateCount: number;
  readonly catalogPath: string;
}

const SPARTAN_PRESET_IMPORT = '@import "@spartan-ng/brain/hlm-tailwind-preset.css";';

/** Names that exist only in Pro blocks. When one of them becomes free, replace its name here. */
const PRO_IMPLEMENTATION_PROBES: readonly string[] = [
  'filteredAuditEvents',
  'groupedInboxSections',
  'effectiveBaseline',
  'replyInProgress',
];

/** Source that goes into the registry. Always with LF, so Windows and Linux build the same files. */
function readSource(path: string): string {
  return readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
}

function toPosix(p: string): string {
  return p.replaceAll('\\', '/');
}

function listFilesRecursive(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function resolveProDir(root: string): string | null {
  const raw = process.env['ARC_NG_PRO_DIR'];
  if (raw !== undefined) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.toLowerCase() === 'none' || trimmed.toLowerCase() === 'false') {
      return null;
    }
    const resolved = resolve(trimmed);
    if (!existsSync(join(resolved, 'blocks'))) {
      throw new Error(
        `ARC_NG_PRO_DIR="${resolved}" does not contain a "blocks/" directory. Fix the path or set ARC_NG_PRO_DIR=none.`,
      );
    }
    return resolved;
  }
  const sibling = resolve(root, '..', 'arc-ng-pro');
  if (existsSync(join(sibling, 'blocks'))) return sibling;
  return null;
}

function extractExample(source: string): string {
  const classIdx = source.search(/@Component\s*\(/);
  const searchSlice = classIdx >= 0 ? source.slice(0, classIdx) : source;
  const match = searchSlice.match(/\/\*\*([\s\S]*?)\*\//g);
  if (!match) return '';
  const lastDoc = match[match.length - 1];
  const exMatch = lastDoc.match(/@example\s*\r?\n([\s\S]*?)\*\//);
  if (!exMatch) return '';
  return exMatch[1]
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*\*\s?/, ''))
    .join('\n')
    .trim();
}

function readBalanced(
  source: string,
  startIdx: number,
  open: string,
  close: string,
): { text: string; end: number } | null {
  if (source[startIdx] !== open) return null;
  let depth = 0;
  let i = startIdx;
  let quote: string | null = null;
  while (i < source.length) {
    const ch = source[i];
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i++;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      i++;
      continue;
    }
    if (ch === open) depth++;
    // The arrow of a function type such as `(v: number) => string` closes nothing.
    else if (ch === close && !(close === '>' && source[i - 1] === '=')) {
      depth--;
      if (depth === 0) {
        return { text: source.slice(startIdx + 1, i), end: i + 1 };
      }
    }
    i++;
  }
  return null;
}

function findPrecedingJsDoc(source: string, matchStart: number): string {
  let end = matchStart;
  while (end > 0 && /\s/.test(source[end - 1])) end--;
  if (end < 2 || source.slice(end - 2, end) !== '*/') return '';
  const openIdx = source.lastIndexOf('/**', end - 2);
  if (openIdx === -1) return '';
  const body = source.slice(openIdx + 3, end - 2);
  if (body.includes('*/')) return '';
  return body
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .filter(Boolean)
    .join(' ');
}

/** Splits call arguments into the first one (the default value) and the rest (the options). */
function splitFirstArgument(args: string): [first: string, rest: string] {
  let depth = 0;
  let quote = '';
  for (let i = 0; i < args.length; i++) {
    const ch = args[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
    } else if (ch === "'" || ch === '"' || ch === '`') quote = ch;
    else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
    else if (ch === ',' && depth === 0) return [args.slice(0, i).trim(), args.slice(i + 1)];
  }
  return [args.trim(), ''];
}

/** Lists the inputs, models and outputs declared in a component's source. */
export function extractApiMembers(source: string): ApiMemberDoc[] {
  const members: ApiMemberDoc[] = [];
  const declRe = /(?:public\s+)?readonly\s+(\w+)\s*=\s*(input\.required|input|model\.required|model|output)/g;
  for (const m of source.matchAll(declRe)) {
    const matchStart = m.index ?? 0;
    const name = m[1];
    const fn = m[2];
    let cursor = matchStart + m[0].length;
    while (cursor < source.length && /\s/.test(source[cursor])) cursor++;

    let explicitType = '';
    if (source[cursor] === '<') {
      const generic = readBalanced(source, cursor, '<', '>');
      if (!generic) continue;
      explicitType = generic.text.trim();
      cursor = generic.end;
      while (cursor < source.length && /\s/.test(source[cursor])) cursor++;
    }

    if (source[cursor] !== '(') continue;
    const callArgs = readBalanced(source, cursor, '(', ')');
    if (!callArgs) continue;
    const required = fn.endsWith('.required');
    // Required inputs have no default value, so their only argument is the options.
    const [arg, options] = required ? ['', callArgs.text] : splitFirstArgument(callArgs.text);
    const alias = options.match(/\balias:\s*'([^']+)'/)?.[1];
    const description = findPrecedingJsDoc(source, matchStart);
    const kind: ApiMemberDoc['kind'] =
      fn.startsWith('model') ? 'model' : fn === 'output' ? 'output' : 'input';
    const type = explicitType || inferDefaultType(arg);

    members.push({
      name: alias ?? name,
      kind,
      required,
      type,
      ...(arg && !required && kind !== 'output' ? { defaultValue: arg } : {}),
      description,
    });
  }
  return members;
}

function inferDefaultType(arg: string | undefined): string {
  if (!arg) return 'unknown';
  if (arg === 'true' || arg === 'false') return 'boolean';
  if (/^-?\d+(\.\d+)?$/.test(arg)) return 'number';
  if (/^['"`]/.test(arg)) return 'string';
  if (arg.startsWith('[')) return 'array';
  if (arg.startsWith('{')) return 'object';
  return 'unknown';
}

/**
 * Matches the specifier of real top-level `import … from` / `export … from`
 * statements. Anchored to column 0 so `@example` code inside JSDoc is ignored.
 */
const MODULE_SPECIFIER_RE = /^(?:import|export)\s[^;'"]*?from\s+['"]([^'"]+)['"]/gm;

function detectUiDependencies(contents: readonly string[], selfName: string): string[] {
  const deps = new Set<string>();
  for (const content of contents) {
    for (const m of content.matchAll(MODULE_SPECIFIER_RE)) {
      const ui = m[1].match(/^@arc-ng\/ui\/([a-z0-9-]+)$/);
      if (ui && ui[1] !== selfName) deps.add(ui[1]);
    }
  }
  return [...deps].sort();
}

/** Lists the npm packages imported by the given sources (Angular and Arc-NG excluded). */
export function detectNpmDependencies(contents: readonly string[]): string[] {
  const deps = new Set<string>();
  for (const content of contents) {
    for (const m of content.matchAll(MODULE_SPECIFIER_RE)) {
      const pkg = m[1].match(/^(?:@[^/]+\/[^/]+|[^./][^/]*)/)?.[0];
      if (!pkg) continue;
      if (
        pkg.startsWith('@angular/core') ||
        pkg.startsWith('@angular/common') ||
        pkg.startsWith('@angular/forms') ||
        pkg.startsWith('@angular/router') ||
        pkg.startsWith('@arc-ng/')
      ) {
        continue;
      }
      deps.add(pkg);
    }
  }
  return [...deps].sort();
}

/** The entry that exports each name of `@arc-ng/ui`. */
export function mapUiExports(entries: readonly Pick<UiRegistryEntry, 'name' | 'files'>[]): Map<string, string> {
  const owners = new Map<string, string>();
  for (const entry of entries) {
    for (const { content } of entry.files) {
      for (const [, name] of content.matchAll(
        /^export (?:declare )?(?:abstract )?(?:const|let|function|class|type|interface|enum) (\w+)/gm,
      )) {
        owners.set(name, entry.name);
      }
      for (const [, names] of content.matchAll(/^export (?:type )?\{([^}]*)\}/gm)) {
        for (const item of names.split(',')) {
          const name = item.trim().split(/\s+/).at(-1);
          if (name) owners.set(name, entry.name);
        }
      }
    }
  }
  return owners;
}

/**
 * Components and packages that the sources import and that `arc-ng add` would not install.
 * An app that adds only this block would then not compile.
 */
export function findMissingDependencies(
  contents: readonly string[],
  declared: { readonly ui: readonly string[]; readonly npm: readonly string[] },
  uiEntries: readonly UiRegistryEntry[],
): { readonly ui: string[]; readonly npm: string[] } {
  const owners = mapUiExports(uiEntries);
  const byName = new Map(uiEntries.map((entry) => [entry.name, entry]));
  const installed = new Set<string>();
  const npm = new Set(declared.npm);
  const queue = [...declared.ui];
  for (let name = queue.pop(); name !== undefined; name = queue.pop()) {
    const entry = byName.get(name);
    if (!entry || installed.has(name)) continue;
    installed.add(name);
    queue.push(...entry.uiDependencies);
    entry.npmDependencies.forEach((dep) => npm.add(dep));
  }
  const ui = new Set(detectUiDependencies(contents, ''));
  for (const content of contents) {
    for (const [, names] of content.matchAll(/^import (?:type )?\{([^}]*)\} from '@arc-ng\/ui'/gm)) {
      for (const item of names.split(',')) {
        const name = item.trim().replace(/^type\s+/, '').split(/\s+/)[0];
        if (name) ui.add(owners.get(name) ?? name);
      }
    }
  }
  return {
    ui: [...ui].filter((name) => !installed.has(name)).sort(),
    npm: detectNpmDependencies(contents).filter((name) => !npm.has(name)),
  };
}

function assertDependenciesDeclared(blocks: readonly RegistryEntry[], uiEntries: readonly UiRegistryEntry[]): void {
  for (const block of blocks) {
    const missing = findMissingDependencies(block.files.map((file) => file.content), block.dependencies, uiEntries);
    for (const [field, names] of [['uiDependencies', missing.ui], ['npmDependencies', missing.npm]] as const) {
      if (names.length > 0) {
        throw new Error(`Block "${block.name}" imports ${names.join(', ')}. Add to "${field}" in its block.json.`);
      }
    }
  }
}

/** Packages `arc-ng init` installs. Any Tailwind v4 release is supported, as documented. */
const INIT_NPM_VERSIONS: Readonly<Record<string, string>> = {
  tailwindcss: '^4.0.0',
  '@tailwindcss/postcss': '^4.0.0',
  postcss: '^8.0.0',
};

/**
 * Supported version range of every npm package the registry asks users to install.
 * Ranges come from the peer dependencies of `@arc-ng/ui`, else from the root package.json.
 * Fails the build when an entry needs a package this repo does not use.
 */
function resolveNpmVersions(
  root: string,
  entries: ReadonlyMap<string, readonly string[]>,
): Record<string, string> {
  const readPackage = (...path: string[]) =>
    JSON.parse(readFileSync(join(root, ...path, 'package.json'), 'utf8')) as {
      readonly dependencies?: Readonly<Record<string, string>>;
      readonly peerDependencies?: Readonly<Record<string, string>>;
    };
  const rootRanges = readPackage().dependencies ?? {};
  const supported: Readonly<Record<string, string>> = {
    ...rootRanges,
    ...readPackage('projects', 'ui').peerDependencies,
    ...INIT_NPM_VERSIONS,
  };

  const versions: Record<string, string> = {};
  for (const [name, deps] of entries) {
    const unknown = deps.filter((dep) => !(dep in rootRanges));
    if (unknown.length > 0) {
      throw new Error(
        `Registry entry "${name}" lists npm packages missing from the root package.json dependencies: ${unknown.join(', ')}.`,
      );
    }
    for (const dep of deps) versions[dep] = supported[dep];
  }
  return Object.fromEntries(Object.entries(versions).sort(([a], [b]) => (a < b ? -1 : 1)));
}

function readBlocksFromDir(blocksRoot: string, expectedTier: BlockTier): RegistryEntry[] {
  const entries: RegistryEntry[] = [];
  const blockDirs = readdirSync(blocksRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const dirName of blockDirs) {
    const manifestPath = join(blocksRoot, dirName, 'block.json');
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as BlockManifest;
    if (manifest.tier !== expectedTier) {
      throw new Error(
        `Tier boundary violation: "${manifest.name}" in "${blocksRoot}" has tier="${manifest.tier}" (expected "${expectedTier}").`,
      );
    }
    const files: RegistryFile[] = manifest.files.map((relPath) => ({
      path: toPosix(relPath),
      content: readSource(join(blocksRoot, dirName, relPath)),
    }));
    const primarySource = files[0]?.content ?? '';
    entries.push({
      name: manifest.name,
      title: manifest.title,
      description: manifest.description,
      tier: manifest.tier,
      category: manifest.category,
      preview: `previews/${manifest.name}.png`,
      example: extractExample(primarySource),
      api: extractApiMembers(primarySource),
      files,
      dependencies: {
        npm: [...manifest.npmDependencies].sort(),
        ui: [...manifest.uiDependencies].sort(),
      },
    });
  }
  return entries;
}

function loadPublicProMetadata(root: string): PublicProMetadataFile {
  const candidates = [
    join(root, 'projects', 'registry', 'src', 'public-pro-metadata.json'),
    resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'projects', 'registry', 'src', 'public-pro-metadata.json'),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return JSON.parse(readFileSync(candidate, 'utf8')) as PublicProMetadataFile;
    }
  }
  throw new Error('Missing projects/registry/src/public-pro-metadata.json');
}

/** Every UI entry with its title and purpose, except `utils`, which people do not use on its own. */
function loadComponents(root: string, uiEntries: readonly UiRegistryEntry[]): ComponentMeta[] {
  const path = join(root, 'projects', 'docs', 'content', 'components.json');
  const texts = JSON.parse(readFileSync(path, 'utf8')) as Record<string, Omit<ComponentMeta, 'name'>>;
  const names = uiEntries.map((entry) => entry.name).filter((name) => name !== 'utils');
  const wrong = [...names.filter((name) => !texts[name]), ...Object.keys(texts).filter((name) => !names.includes(name))];
  if (wrong.length) throw new Error(`content/components.json and projects/ui do not match: ${wrong.join(', ')}.`);
  return names.map((name) => {
    const { title, description, category } = texts[name];
    return { name, title, description, category };
  });
}

function validatePublicRegistryOutput(
  publicDir: string,
  catalogPath: string,
  proBlockNames: ReadonlySet<string>,
): void {
  if (existsSync(join(publicDir, 'templates.json'))) {
    throw new Error('Security check failed: registry/public/templates.json must not exist.');
  }

  for (const filePath of listFilesRecursive(publicDir)) {
    const content = readFileSync(filePath, 'utf8');
    for (const probe of PRO_IMPLEMENTATION_PROBES) {
      if (content.includes(probe)) {
        throw new Error(
          `Security check failed: Pro implementation signature "${probe}" leaked into ${filePath}.`,
        );
      }
    }
    if (filePath.endsWith('.json')) {
      const parsed = JSON.parse(content) as Record<string, unknown>;
      const name = typeof parsed['name'] === 'string' ? parsed['name'] : '';
      if (parsed['tier'] === 'pro' || proBlockNames.has(name)) {
        if ('files' in parsed || 'source' in parsed || 'code' in parsed) {
          throw new Error(
            `Security check failed: Pro entry "${name}" in ${filePath} contains source fields.`,
          );
        }
      }
    }
  }

  const catalogContent = readFileSync(catalogPath, 'utf8');
  for (const probe of PRO_IMPLEMENTATION_PROBES) {
    if (catalogContent.includes(probe)) {
      throw new Error(
        `Security check failed: Pro implementation signature "${probe}" leaked into ${catalogPath}.`,
      );
    }
  }
  for (const proName of proBlockNames) {
    const re = new RegExp(`"name":\\s*"${proName}"[\\s\\S]*?"code":\\s*(null|"[^"]*)`);
    const match = catalogContent.match(re);
    if (!match || match[1] !== 'null') {
      throw new Error(
        `Security check failed: Pro block "${proName}" in ${catalogPath} does not have "code": null.`,
      );
    }
  }
}

/**
 * Builds split public (`registry/public/`) and private (`registry/private/`) registries,
 * plus the safe typed docs catalog (`projects/docs/src/app/generated/registry-catalog.ts`).
 */
export function buildRegistry(workspaceRoot?: string): BuildRegistryResult {
  const root =
    workspaceRoot ?? resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const registryRoot = join(root, 'registry');
  const publicDir = join(registryRoot, 'public');
  const publicUiDir = join(publicDir, 'ui');
  const privateDir = join(registryRoot, 'private');

  // Remove any legacy flat files or stale output so public/private never mix.
  if (existsSync(registryRoot)) {
    rmSync(registryRoot, { recursive: true, force: true });
  }
  mkdirSync(publicUiDir, { recursive: true });

  // 1. Free blocks -> registry/public/
  const freeBlocksRoot = join(root, 'projects', 'blocks', 'src', 'lib');
  const freeBlockEntries = readBlocksFromDir(freeBlocksRoot, 'free');
  for (const entry of freeBlockEntries) {
    writeFileSync(
      join(publicDir, `${entry.name}.json`),
      JSON.stringify(entry, null, 2) + '\n',
      'utf8',
    );
  }

  // 2. MIT UI primitives & helm components -> registry/public/ui/
  const uiRoot = join(root, 'projects', 'ui', 'src', 'lib');
  const uiEntries: UiRegistryEntry[] = [];

  for (const entry of readdirSync(uiRoot, { withFileTypes: true })) {
    if (
      entry.isFile() &&
      entry.name.endsWith('.ts') &&
      !entry.name.endsWith('.spec.ts') &&
      !entry.name.endsWith('.d.ts')
    ) {
      const name = entry.name.replace(/\.ts$/, '');
      const content = readSource(join(uiRoot, entry.name));
      const uiEntry: UiRegistryEntry = {
        name,
        kind: 'primitive',
        files: [{ path: entry.name, content }],
        uiDependencies: detectUiDependencies([content.replace(/from '\.\/([a-z0-9-]+)'/g, "from '@arc-ng/ui/$1'")], name),
        npmDependencies: detectNpmDependencies([content]),
      };
      uiEntries.push(uiEntry);
      writeFileSync(
        join(publicUiDir, `${name}.json`),
        JSON.stringify(uiEntry, null, 2) + '\n',
        'utf8',
      );
    }
  }

  const helmRoot = join(uiRoot, 'helm');
  if (existsSync(helmRoot)) {
    for (const entry of readdirSync(helmRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const name = entry.name;
      const folder = join(helmRoot, name);
      const files: RegistryFile[] = listFilesRecursive(folder)
        .sort()
        .map((full) => ({
          path: toPosix(relative(folder, full)),
          content: readSource(full),
        }));
      const contents = files.map((f) => f.content);
      const uiEntry: UiRegistryEntry = {
        name,
        kind: 'helm',
        files,
        uiDependencies: detectUiDependencies(contents, name),
        npmDependencies: detectNpmDependencies(contents),
      };
      uiEntries.push(uiEntry);
      writeFileSync(
        join(publicUiDir, `${name}.json`),
        JSON.stringify(uiEntry, null, 2) + '\n',
        'utf8',
      );
    }
  }
  uiEntries.sort((a, b) => a.name.localeCompare(b.name));
  assertDependenciesDeclared(freeBlockEntries, uiEntries);

  // 3. Tokens -> registry/public/tokens.json
  const tokensPath = join(root, 'projects', 'ui', 'src', 'styles', 'tokens.css');
  const fullTokensCss = readSource(tokensPath);
  const tokensCss = fullTokensCss
    .replace(
      new RegExp(`^.*${SPARTAN_PRESET_IMPORT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*\\r?\\n?`, 'm'),
      '',
    )
    .trimStart();
  const tokens: TokensRegistry = {
    spartanPresetImport: SPARTAN_PRESET_IMPORT,
    tokensCss,
    fullTokensCss,
    baseCss: readSource(join(dirname(tokensPath), 'base.css')),
  };
  writeFileSync(join(publicDir, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n', 'utf8');

  // 4. Safe public metadata for Pro blocks & templates
  const publicProMeta = loadPublicProMetadata(root);
  const proBlockNames = new Set(publicProMeta.blocks.map((b) => b.name));
  // Uses the public Pro metadata, so public-only builds produce the same index.
  const npmVersions = resolveNpmVersions(
    root,
    new Map<string, readonly string[]>([
      ['init', Object.keys(INIT_NPM_VERSIONS)],
      ...uiEntries.map((u) => [`ui/${u.name}`, u.npmDependencies] as const),
      ...freeBlockEntries.map((b) => [b.name, b.dependencies.npm] as const),
      ...publicProMeta.blocks.map((b) => [b.name, b.dependencies.npm] as const),
    ]),
  );

  // 5. Private registry -> registry/private/ (ONLY when ARC_NG_PRO_DIR / sibling arc-ng-pro exists)
  const proDir = resolveProDir(root);
  let privateOutputDir: string | null = null;
  let privateTemplateCount = 0;

  if (proDir) {
    mkdirSync(privateDir, { recursive: true });
    privateOutputDir = privateDir;

    const proBlocks = readBlocksFromDir(join(proDir, 'blocks'), 'pro');
    assertDependenciesDeclared(proBlocks, uiEntries);
    for (const entry of proBlocks) {
      proBlockNames.add(entry.name);
      writeFileSync(
        join(privateDir, `${entry.name}.json`),
        JSON.stringify(entry, null, 2) + '\n',
        'utf8',
      );
    }

    const templatesMetaPath = join(proDir, 'templates', 'templates-meta.json');
    if (existsSync(templatesMetaPath)) {
      const privateMeta = JSON.parse(readFileSync(templatesMetaPath, 'utf8')) as PrivateTemplateMeta[];
      const privateTemplates: TemplateRegistryEntry[] = privateMeta.map((meta) => ({
        ...meta,
        source: existsSync(join(proDir, meta.file))
          ? readSource(join(proDir, meta.file))
          : '',
      }));
      privateTemplateCount = privateTemplates.length;
      writeFileSync(
        join(privateDir, 'templates.json'),
        JSON.stringify(privateTemplates, null, 2) + '\n',
        'utf8',
      );
    }
  }

  // 6. Public index.json (metadata ONLY — zero files, source, or code)
  const allIndexBlocks = [
    ...freeBlockEntries.map((b) => ({
      name: b.name,
      title: b.title,
      description: b.description,
      tier: b.tier,
      category: b.category,
      preview: b.preview,
      dependencies: b.dependencies,
    })),
    ...publicProMeta.blocks.map((b) => ({
      name: b.name,
      title: b.title,
      description: b.description,
      tier: b.tier,
      category: b.category,
      preview: b.preview,
      dependencies: b.dependencies,
    })),
  ].sort((a, b) => a.name.localeCompare(b.name));

  const index: RegistryIndex = {
    generatedAt: new Date().toISOString(),
    npmVersions,
    blocks: allIndexBlocks,
    ui: uiEntries.map((u) => ({
      name: u.name,
      kind: u.kind,
      uiDependencies: u.uiDependencies,
    })),
    components: loadComponents(root, uiEntries),
    templates: publicProMeta.templates,
  };
  writeFileSync(join(publicDir, 'index.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');

  // 7. Docs catalog (typed TS module; Pro blocks strictly have code: null)
  const catalogBlocks: RegistryCatalogBlock[] = [
    ...freeBlockEntries.map((b) => ({
      name: b.name,
      title: b.title,
      description: b.description,
      tier: b.tier,
      category: b.category,
      example: b.example,
      api: b.api,
      dependencies: b.dependencies,
      code: b.files[0]?.content ?? '',
    })),
    ...publicProMeta.blocks.map((b) => ({
      name: b.name,
      title: b.title,
      description: b.description,
      tier: b.tier,
      category: b.category,
      example: b.example,
      api: b.api,
      dependencies: b.dependencies,
      code: null,
    })),
  ].sort((a, b) => a.name.localeCompare(b.name));

  const catalogSlugs = catalogBlocks.map((b) => b.name);
  const catalogPath = join(
    root,
    'projects',
    'docs',
    'src',
    'app',
    'generated',
    'registry-catalog.ts',
  );
  mkdirSync(dirname(catalogPath), { recursive: true });
  const catalogSource = [
    '// Auto-generated by projects/registry/src/index.ts — do not edit manually.',
    '',
    "export type CatalogBlockTier = 'free' | 'pro';",
    '',
    'export interface CatalogApiMember {',
    '  readonly name: string;',
    "  readonly kind: 'input' | 'model' | 'output';",
    '  readonly required: boolean;',
    '  readonly type: string;',
    '  readonly defaultValue?: string;',
    '  readonly description: string;',
    '}',
    '',
    'export interface RegistryCatalogBlock {',
    '  readonly name: string;',
    '  readonly title: string;',
    '  readonly description: string;',
    '  readonly tier: CatalogBlockTier;',
    '  readonly category: string;',
    '  readonly example: string;',
    '  readonly api: readonly CatalogApiMember[];',
    '  readonly dependencies: {',
    '    readonly npm: readonly string[];',
    '    readonly ui: readonly string[];',
    '  };',
    '  readonly code: string | null;',
    '}',
    '',
    'export interface RegistryCatalogTemplate {',
    '  readonly name: string;',
    '  readonly title: string;',
    '  readonly description: string;',
    '  readonly route: string;',
    '  readonly blocks: readonly string[];',
    '  readonly wiring: string;',
    '}',
    '',
    `export const REGISTRY_BLOCK_SLUGS: readonly string[] = ${JSON.stringify(catalogSlugs, null, 2)};`,
    '',
    `export const REGISTRY_BLOCKS: readonly RegistryCatalogBlock[] = ${JSON.stringify(catalogBlocks, null, 2)};`,
    '',
    `export const REGISTRY_TEMPLATES: readonly RegistryCatalogTemplate[] = ${JSON.stringify(publicProMeta.templates, null, 2)};`,
    '',
    `export const REGISTRY_TOKENS_CSS: string = ${JSON.stringify(tokensCss)};`,
    '',
  ].join('\n');
  writeFileSync(catalogPath, catalogSource, 'utf8');

  // 8. Validate public outputs contain zero Pro source or implementation leaks.
  validatePublicRegistryOutput(publicDir, catalogPath, proBlockNames);

  return {
    publicDir,
    privateDir: privateOutputDir,
    freeBlockCount: freeBlockEntries.length,
    proBlockCount: publicProMeta.blocks.length,
    uiCount: uiEntries.length,
    templateCount: privateTemplateCount || publicProMeta.templates.length,
    catalogPath,
  };
}

const isMain =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isMain) {
  const result = buildRegistry();
  console.log(
    `Public registry built at ${result.publicDir}: ${result.freeBlockCount} free blocks, ${result.uiCount} UI pieces (${result.proBlockCount} Pro metadata entries).`,
  );
  if (result.privateDir) {
    console.log(
      `Private registry built at ${result.privateDir}: ${result.proBlockCount} Pro blocks, ${result.templateCount} templates.`,
    );
  } else {
    console.log('Private registry skipped (public-only mode).');
  }
}
