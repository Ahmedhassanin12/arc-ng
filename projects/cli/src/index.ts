#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import semver from 'semver';
import { LICENSE_PRODUCT_IDS, validateLicenseKey } from './license.js';
import { addStyleImports, findAppStyles } from './stylesheet.js';

/** Read from the package, so a release cannot forget it. */
export const CLI_VERSION = (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;

interface ArcConfig {
  uiDir: string;
  blocksDir: string;
  tokensFile: string;
  /** Written by earlier versions; `login` now saves the key in the home folder. */
  licenseKey?: string;
}

interface RegistryFile {
  readonly path: string;
  readonly content: string;
}

interface BlockRegistryEntry {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly tier: 'free' | 'pro';
  readonly category: string;
  readonly example: string;
  readonly files: readonly RegistryFile[];
  readonly dependencies: {
    readonly npm: readonly string[];
    readonly ui: readonly string[];
  };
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
  /** Optional page styles. Missing in registries made before tokens and page styles were split. */
  readonly baseCss?: string;
}

interface RegistryIndex {
  /** Supported version range per npm package. */
  readonly npmVersions?: Readonly<Record<string, string>>;
  /** Free components, installable on their own. */
  readonly ui: readonly { readonly name: string }[];
  readonly blocks: readonly {
    readonly name: string;
    readonly title: string;
    readonly description: string;
    readonly tier: 'free' | 'pro';
    readonly category: string;
  }[];
}

interface PackageJsonShape {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

/** Records each installed file as it was written, to tell user edits from outdated files. */
const LOCK_FILE = 'arc-ng.lock.json';

const defaultConfig = (sourceRoot = 'src'): ArcConfig => ({
  uiDir: `${sourceRoot}/app/ui`,
  blocksDir: `${sourceRoot}/app/blocks`,
  tokensFile: `${sourceRoot}/arc-tokens.css`,
});

/** Flags that never take a value, so `add --overwrite <block>` parses correctly. */
const BOOLEAN_FLAGS: ReadonlySet<string> = new Set(['overwrite', 'base', 'skip-install', 'dry-run', 'help', 'version']);
const VALUE_FLAGS: ReadonlySet<string> = new Set(['cwd', 'registry', 'private-registry', 'key', 'project']);

function toPosix(p: string): string {
  return p.replaceAll('\\', '/');
}

function parseArgs(argv: readonly string[]): {
  command?: string;
  positional: string[];
  flags: Record<string, string | boolean>;
} {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '-h' || token === '-v') {
      flags[token === '-h' ? 'help' : 'version'] = true;
    } else if (token.startsWith('--')) {
      const equals = token.indexOf('=');
      const key = token.slice(2, equals < 0 ? undefined : equals);
      if (BOOLEAN_FLAGS.has(key) && equals < 0) {
        flags[key] = true;
      } else if (VALUE_FLAGS.has(key)) {
        const value = equals < 0 ? argv[++i] : token.slice(equals + 1);
        if (!value || value.startsWith('--')) throw new Error(`--${key} needs a value.`);
        flags[key] = value;
      } else {
        // A mistyped --dry-run must not write files.
        throw new Error(`Unknown option "${token}". Run "arc-ng --help" to see the options.`);
      }
    } else {
      positional.push(token);
    }
  }
  const [command, ...rest] = positional;
  return { command, positional: rest, flags };
}

function resolvePublicRegistryDir(flags: Record<string, string | boolean>): string {
  if (typeof flags['registry'] === 'string') return resolve(flags['registry']);
  if (process.env['ARC_NG_REGISTRY']) return resolve(process.env['ARC_NG_REGISTRY']);
  const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const bundled = join(pkgRoot, 'registry-public');
  if (existsSync(join(bundled, 'index.json'))) return bundled;
  return resolve(pkgRoot, '..', '..', 'registry', 'public');
}

function resolvePrivateRegistryDir(flags: Record<string, string | boolean>): string {
  if (typeof flags['private-registry'] === 'string') return resolve(flags['private-registry']);
  if (process.env['ARC_NG_PRIVATE_REGISTRY']) return resolve(process.env['ARC_NG_PRIVATE_REGISTRY']);
  const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  return resolve(pkgRoot, '..', '..', 'registry', 'private');
}

function readArcConfig(cwd: string, sourceRoot?: string): ArcConfig {
  const defaults = defaultConfig(sourceRoot);
  const configPath = join(cwd, '.arc-ng.json');
  if (!existsSync(configPath)) return defaults;
  const parsed = JSON.parse(readFileSync(configPath, 'utf8')) as Partial<ArcConfig>;
  return {
    uiDir: parsed.uiDir ?? defaults.uiDir,
    blocksDir: parsed.blocksDir ?? defaults.blocksDir,
    tokensFile: parsed.tokensFile ?? defaults.tokensFile,
    ...(parsed.licenseKey ? { licenseKey: parsed.licenseKey } : {}),
  };
}

function writeArcConfig(cwd: string, config: ArcConfig): void {
  // Without a key the file holds only shared settings and is safe to commit.
  if (config.licenseKey) ensureGitignoreHasArcConfig(cwd);
  writeFileSync(join(cwd, '.arc-ng.json'), JSON.stringify(config, null, 2) + '\n', 'utf8');
}

function credentialsPath(): string {
  return join(homedir(), '.arc-ng', 'credentials.json');
}

function readSavedLicenseKey(): string | undefined {
  const path = credentialsPath();
  if (!existsSync(path)) return undefined;
  try {
    return (JSON.parse(readFileSync(path, 'utf8')) as { licenseKey?: string }).licenseKey;
  } catch {
    throw new Error(`${path} is not valid JSON. Run "arc-ng login <license-key>" to replace it.`);
  }
}

function saveLicenseKey(licenseKey: string): void {
  const path = credentialsPath();
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  writeFileSync(path, JSON.stringify({ licenseKey }, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });
  // `mode` only applies to new files.
  chmodSync(path, 0o600);
}

function ensureGitignoreHasArcConfig(cwd: string): void {
  const giPath = join(cwd, '.gitignore');
  const existing = existsSync(giPath) ? readFileSync(giPath, 'utf8') : '';
  const lines = existing.split(/\r?\n/).map((l) => l.trim());
  if (lines.includes('.arc-ng.json')) return;
  const separator = existing.length > 0 && !existing.endsWith('\n') ? '\n' : '';
  writeFileSync(giPath, `${existing}${separator}.arc-ng.json\n`, 'utf8');
}

function readPackageJson(cwd: string): PackageJsonShape {
  return JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')) as PackageJsonShape;
}

function hasDependency(pkg: PackageJsonShape, name: string): boolean {
  return Boolean(pkg.dependencies?.[name] || pkg.devDependencies?.[name]);
}

/** Runs before any file is written, so a running app never meets an import it cannot find. */
function runNpmInstall(cwd: string, packages: readonly string[]): void {
  if (packages.length === 0) return;
  console.log(`Installing dependencies: ${packages.join(', ')}...`);
  // npm.cmd needs a shell, and cmd.exe drops an unquoted "^" from ranges such as ^1.2.0.
  // It gets one string, because Node prints a deprecation warning for a shell with separate arguments.
  const result =
    process.platform === 'win32'
      ? spawnSync(['npm.cmd install', ...packages.map((spec) => `"${spec}"`)].join(' '), {
          cwd,
          stdio: 'inherit',
          shell: true,
        })
      : spawnSync('npm', ['install', ...packages], { cwd, stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error(`npm install failed for: ${packages.join(', ')}`);
  }
}

function rewriteRelativeImport(fromFile: string, toPathWithoutExt: string): string {
  const rel = toPosix(relative(dirname(fromFile), toPathWithoutExt));
  return rel.startsWith('.') ? rel : `./${rel}`;
}

/**
 * - `outdated`: untouched since install, and the registry has a newer version
 * - `edited`: changed by the user, nothing newer in the registry
 * - `conflict`: changed by the user (or not tracked), and the registry version differs
 */
type FileStatus = 'created' | 'updated' | 'unchanged' | 'outdated' | 'edited' | 'conflict';

const normalizeEol = (text: string): string => text.replaceAll('\r\n', '\n');
const hashContent = (text: string): string =>
  createHash('sha256').update(normalizeEol(text)).digest('hex');

/** Writes registry files into the app and keeps `arc-ng.lock.json` in step. */
class FileInstaller {
  readonly results: { readonly path: string; readonly status: FileStatus }[] = [];
  private readonly hashes: Record<string, string>;

  constructor(
    private readonly cwd: string,
    /** Which existing files that differ may be replaced. */
    private readonly replaceable: ReadonlySet<FileStatus>,
    private readonly dryRun = false,
  ) {
    this.hashes = this.readLock();
  }

  write(dest: string, content: string): FileStatus {
    const path = toPosix(relative(this.cwd, dest));
    let status = this.compare(path, dest, content);
    const replace = this.replaceable.has(status);
    if (replace) status = 'updated';
    if (status === 'created' || replace) {
      if (!this.dryRun) {
        mkdirSync(dirname(dest), { recursive: true });
        writeFileSync(dest, content, 'utf8');
      }
    }
    if (status === 'created' || status === 'updated' || status === 'unchanged') {
      this.hashes[path] = hashContent(content);
    }
    this.results.push({ path, status });
    return status;
  }

  /** Changes a file on the CLI's own behalf, so it does not count as a user edit. */
  amend(dest: string, change: (content: string) => string): void {
    if (this.dryRun || !existsSync(dest)) return;
    const path = toPosix(relative(this.cwd, dest));
    const before = readFileSync(dest, 'utf8');
    const after = change(before);
    if (after === before) return;
    writeFileSync(dest, after, 'utf8');
    if (this.hashes[path] === hashContent(before)) this.hashes[path] = hashContent(after);
  }

  paths(...statuses: readonly FileStatus[]): string[] {
    return this.results.filter((r) => statuses.includes(r.status)).map((r) => r.path);
  }

  saveLock(): void {
    if (this.dryRun) return;
    const files = Object.fromEntries(
      Object.entries(this.hashes)
        .filter(([path]) => existsSync(join(this.cwd, path)))
        .sort(([a], [b]) => (a < b ? -1 : 1)),
    );
    writeFileSync(join(this.cwd, LOCK_FILE), JSON.stringify({ files }, null, 2) + '\n', 'utf8');
  }

  private compare(path: string, dest: string, content: string): FileStatus {
    if (!existsSync(dest)) return 'created';
    const current = hashContent(readFileSync(dest, 'utf8'));
    const latest = hashContent(content);
    const installed = this.hashes[path];
    if (current === latest) return 'unchanged';
    if (installed === current) return 'outdated';
    return installed === latest ? 'edited' : 'conflict';
  }

  private readLock(): Record<string, string> {
    const lockPath = join(this.cwd, LOCK_FILE);
    if (!existsSync(lockPath)) return {};
    try {
      const lock = JSON.parse(readFileSync(lockPath, 'utf8')) as { files?: Record<string, string> };
      return { ...lock.files };
    } catch {
      throw new Error(`${LOCK_FILE} is not valid JSON. Resolve any merge conflict in it, then try again.`);
    }
  }
}

function updateUiBarrel(cwd: string, uiDir: string, entries: ReadonlyMap<string, UiRegistryEntry>): void {
  const barrelPath = join(cwd, uiDir, 'index.ts');
  const existing = existsSync(barrelPath) ? readFileSync(barrelPath, 'utf8') : '';
  const existingLines = new Set(existing.split(/\r?\n/).map((l) => l.trim()));
  const exportSet = new Set<string>();
  for (const entry of entries.values()) {
    if (entry.kind === 'primitive') {
      exportSet.add(`export * from './${entry.name}';`);
    } else {
      exportSet.add(`export * from './helm/${entry.name}/src/index';`);
    }
  }
  // Only append what is missing so hand-written exports and comments survive.
  const missing = [...exportSet].filter((line) => !existingLines.has(line)).sort();
  if (missing.length === 0) return;
  const separator = existing.length > 0 && !existing.endsWith('\n') ? '\n' : '';
  mkdirSync(dirname(barrelPath), { recursive: true });
  writeFileSync(barrelPath, `${existing}${separator}${missing.join('\n')}\n`, 'utf8');
}

const KEEP_EXISTING: ReadonlySet<FileStatus> = new Set();
const OVERWRITE_ALL: ReadonlySet<FileStatus> = new Set(['outdated', 'edited', 'conflict']);

/** Registry tokens, keeping the Spartan preset import when the app's file already has it. */
function tokensContent(tokensPath: string, tokens: TokensRegistry, needsPreset = false): string {
  const hasPreset =
    existsSync(tokensPath) && readFileSync(tokensPath, 'utf8').includes(tokens.spartanPresetImport);
  return needsPreset || hasPreset ? withSpartanPreset(tokens.tokensCss, tokens) : tokens.tokensCss;
}

function withSpartanPreset(css: string, tokens: TokensRegistry): string {
  return css.includes(tokens.spartanPresetImport) ? css : `${tokens.spartanPresetImport}\n\n${css}`;
}

/** Optional page styles, kept beside the tokens file. */
const baseStylesPath = (cwd: string, config: ArcConfig): string =>
  join(cwd, dirname(config.tokensFile), 'arc-base.css');

async function cmdInit(
  cwd: string,
  registryDir: string,
  flags: Record<string, string | boolean>,
): Promise<void> {
  if (flags['dry-run']) throw new Error('--dry-run works with "arc-ng add" and "arc-ng update", not with "init".');
  if (!existsSync(join(cwd, 'angular.json')) || !existsSync(join(cwd, 'package.json'))) {
    throw new Error(`No Angular workspace found at "${cwd}". Run this inside an Angular project root.`);
  }

  const tokensPath = join(registryDir, 'tokens.json');
  if (!existsSync(tokensPath)) {
    throw new Error(`Registry tokens not found at "${tokensPath}". Run npm run build:registry first.`);
  }
  const tokens = JSON.parse(readFileSync(tokensPath, 'utf8')) as TokensRegistry;
  const project = typeof flags['project'] === 'string' ? flags['project'] : undefined;
  const styles = findAppStyles(cwd, project);
  const config = readArcConfig(cwd, styles.sourceRoot);
  const installer = new FileInstaller(cwd, flags['overwrite'] ? OVERWRITE_ALL : KEEP_EXISTING);

  // Tailwind v4 packages
  const npmPlan = planNpmDependencies(cwd, registryDir, ['tailwindcss', '@tailwindcss/postcss', 'postcss']);
  if (!flags['skip-install']) runNpmInstall(cwd, npmPlan.missing);

  // PostCSS config for Tailwind v4
  const postcssPath = join(cwd, '.postcssrc.json');
  if (!existsSync(postcssPath)) {
    writeFileSync(
      postcssPath,
      JSON.stringify({ plugins: { '@tailwindcss/postcss': {} } }, null, 2) + '\n',
      'utf8',
    );
    console.log('Created .postcssrc.json');
  }

  // Page styles change every element, so an app that already has styles only gets them on request.
  const targetBase = baseStylesPath(cwd, config);
  const wantsBase = flags['base'] === true || styles.unstyled || existsSync(targetBase);

  // Tokens file
  const targetTokens = join(cwd, config.tokensFile);
  const tokensResult = installer.write(targetTokens, tokensContent(targetTokens, tokens));
  const baseCss = wantsBase ? tokens.baseCss : undefined;
  if (baseCss) installer.write(targetBase, baseCss);
  installer.saveLock();
  console.log(
    tokensResult === 'created' || tokensResult === 'updated' || tokensResult === 'unchanged'
      ? `Wrote ${config.tokensFile}`
      : `Kept existing ${config.tokensFile} (pass --overwrite to replace it).`,
  );

  // Wire the stylesheet the app loads
  const stylesPath = join(cwd, styles.stylesheet);
  addStyleImports(stylesPath, [
    rewriteRelativeImport(stylesPath, targetTokens),
    ...(baseCss ? [rewriteRelativeImport(stylesPath, targetBase)] : []),
  ]);
  console.log(`Added Tailwind v4 and the Arc-NG tokens to ${styles.stylesheet}.`);
  if (tokens.baseCss && !wantsBase) {
    console.log('Your page styles were left as they are. For the Arc-NG background, text colour and fonts, run "arc-ng init --base".');
  }
  const registered = styles.register?.();
  if (registered === 'registered') console.log(`Added ${styles.stylesheet} to the styles in angular.json.`);

  // Persist shared settings
  writeArcConfig(cwd, config);
  console.log('Wrote .arc-ng.json.');

  printUnsupported(npmPlan);

  const todo = styles.duplicates.map(
    (file) => `Remove the Tailwind import from ${file}. ${styles.stylesheet} loads it now.`,
  );
  if (registered === 'manual') {
    todo.push(`Add "${styles.stylesheet}" as the first entry of "styles" in angular.json. It has comments, so it was not changed.`);
  }
  printFiles('Do this to finish the setup:', '!', todo);

  console.log('\nArc-NG initialized! Try: arc-ng add stats-overview');
}

async function cmdLogin(cwd: string, licenseKey: string | undefined): Promise<void> {
  if (!licenseKey) {
    throw new Error('Usage: arc-ng login <license-key>');
  }
  console.log('Validating license key with Lemon Squeezy...');
  const check = await validateLicenseKey(licenseKey);
  if (!check.valid) {
    throw new Error(check.error ?? 'Invalid license key.');
  }
  saveLicenseKey(licenseKey);
  console.log(`License key saved to ${credentialsPath()} for all your projects.`);

  const { licenseKey: oldKey, ...config } = readArcConfig(cwd);
  if (oldKey) {
    writeArcConfig(cwd, config);
    console.log('Removed the old key from .arc-ng.json. You can now take that file out of .gitignore and commit it.');
  }
}

function cmdList(registryDir: string): void {
  const indexPath = join(registryDir, 'index.json');
  if (!existsSync(indexPath)) {
    throw new Error(`Registry index not found at "${indexPath}".`);
  }
  const index = JSON.parse(readFileSync(indexPath, 'utf8')) as RegistryIndex;
  console.log(`Arc-NG blocks (${index.blocks.length}):\n`);
  for (const b of index.blocks) {
    const tierBadge = b.tier === 'pro' ? '[pro] ' : '[free]';
    console.log(`  ${tierBadge}  ${b.name.padEnd(20)} ${b.category.padEnd(13)} ${b.description}`);
  }
  const components = index.ui.filter((entry) => entry.name !== 'utils').map((entry) => entry.name);
  console.log(`\nComponents, all free (${components.length}):\n\n  ${components.join(', ')}`);
}

interface Registries {
  readonly publicDir: string;
  readonly privateDir: string;
}

function readRegistryIndex(publicDir: string): RegistryIndex | null {
  const indexPath = join(publicDir, 'index.json');
  return existsSync(indexPath) ? (JSON.parse(readFileSync(indexPath, 'utf8')) as RegistryIndex) : null;
}

function isComponent(index: RegistryIndex | null, name: string): boolean {
  return !index?.blocks.some((b) => b.name === name) && (index?.ui.some((entry) => entry.name === name) ?? false);
}

/** Returns a function that loads blocks, checking the license at most once per run. */
function createBlockLoader(
  registries: Registries,
  config: ArcConfig,
  flags: Record<string, string | boolean>,
): (name: string) => Promise<BlockRegistryEntry> {
  const index = readRegistryIndex(registries.publicDir);
  let license: ReturnType<typeof validateLicenseKey> | undefined;

  return async (blockName) => {
    const meta = index?.blocks.find((b) => b.name === blockName);
    const publicBlockPath = join(registries.publicDir, `${blockName}.json`);
    const isPro = meta?.tier === 'pro' || (!existsSync(publicBlockPath) && meta !== undefined);

    let blockPath = publicBlockPath;
    if (isPro) {
      const key =
        (typeof flags['key'] === 'string' ? flags['key'] : undefined) ??
        (process.env['ARC_NG_LICENSE_KEY'] || undefined) ??
        readSavedLicenseKey() ??
        config.licenseKey;
      if (!key) {
        throw new Error(
          LICENSE_PRODUCT_IDS.length === 0
            ? `"${blockName}" is a Pro block, and Pro is not on sale yet. Run "arc-ng list" to see the free blocks.`
            : `"${blockName}" is a Pro block. Activate a license with "arc-ng login <license-key>", pass --key <key>, or set ARC_NG_LICENSE_KEY.`,
        );
      }
      const check = await (license ??= validateLicenseKey(key));
      if (!check.valid) {
        throw new Error(`License validation failed for Pro block "${blockName}": ${check.error}`);
      }
      blockPath = join(registries.privateDir, `${blockName}.json`);
      if (!existsSync(blockPath)) {
        throw new Error(
          `Pro block "${blockName}" is not available in private registry "${registries.privateDir}". Set ARC_NG_PRIVATE_REGISTRY to the folder that has it.`,
        );
      }
    } else if (!existsSync(blockPath)) {
      throw new Error(
        `Block "${blockName}" not found in registry "${registries.publicDir}". Run "arc-ng list" to see available blocks.`,
      );
    }
    return JSON.parse(readFileSync(blockPath, 'utf8')) as BlockRegistryEntry;
  };
}

/** Loads the named UI entries and everything they depend on. */
function collectUiEntries(publicDir: string, names: readonly string[]): Map<string, UiRegistryEntry> {
  const entries = new Map<string, UiRegistryEntry>();
  const queue = [...names];
  while (queue.length > 0) {
    const name = queue.shift()!;
    if (entries.has(name)) continue;
    const uiPath = join(publicDir, 'ui', `${name}.json`);
    if (!existsSync(uiPath)) continue;
    const entry = JSON.parse(readFileSync(uiPath, 'utf8')) as UiRegistryEntry;
    entries.set(name, entry);
    queue.push(...entry.uiDependencies);
  }
  return entries;
}

function uiFileDest(cwd: string, config: ArcConfig, entry: UiRegistryEntry, file: RegistryFile): string {
  return entry.kind === 'primitive'
    ? join(cwd, config.uiDir, file.path)
    : join(cwd, config.uiDir, 'helm', entry.name, file.path);
}

/** Points `@arc-ng/ui` imports at the copies inside the app. */
function localizeImports(content: string, dest: string, cwd: string, config: ArcConfig): string {
  return content
    .replace(
      /from\s+(['"])@arc-ng\/ui\1/g,
      (_match, quote: string) =>
        `from ${quote}${rewriteRelativeImport(dest, join(cwd, config.uiDir, 'index'))}${quote}`,
    )
    .replace(/from\s+(['"])@arc-ng\/ui\/([a-z0-9-]+)\1/g, (_match, quote: string, sub: string) => {
      const target = join(cwd, config.uiDir, 'helm', sub, 'src', 'index');
      return `from ${quote}${rewriteRelativeImport(dest, target)}${quote}`;
    });
}

function installFiles(
  installer: FileInstaller,
  cwd: string,
  config: ArcConfig,
  blocks: readonly BlockRegistryEntry[],
  uiEntries: ReadonlyMap<string, UiRegistryEntry>,
): void {
  for (const entry of uiEntries.values()) {
    for (const file of entry.files) {
      const dest = uiFileDest(cwd, config, entry, file);
      installer.write(dest, localizeImports(file.content, dest, cwd, config));
    }
  }
  for (const block of blocks) {
    for (const file of block.files) {
      const dest = join(cwd, config.blocksDir, block.name, file.path);
      installer.write(dest, localizeImports(file.content, dest, cwd, config));
    }
  }
}

function collectNpmDependencies(
  blocks: readonly BlockRegistryEntry[],
  uiEntries: ReadonlyMap<string, UiRegistryEntry>,
): Set<string> {
  return new Set([
    ...blocks.flatMap((block) => block.dependencies.npm),
    ...[...uiEntries.values()].flatMap((entry) => entry.npmDependencies),
  ]);
}

/** Version of a package in the nearest `node_modules`, or the lowest one package.json allows. */
function currentVersion(cwd: string, pkg: PackageJsonShape, name: string): string | null {
  for (let dir = cwd; ; dir = dirname(dir)) {
    const manifest = join(dir, 'node_modules', name, 'package.json');
    if (existsSync(manifest)) {
      return (JSON.parse(readFileSync(manifest, 'utf8')) as { version?: string }).version ?? null;
    }
    if (dirname(dir) === dir) break;
  }
  const declared = pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? '';
  // Tags, URLs and workspace links have no range to compare.
  return semver.validRange(declared) ? (semver.minVersion(declared)?.version ?? null) : null;
}

interface NpmPlan {
  /** Install specs of packages the app lacks, such as `cn@^0.5.2`. */
  readonly missing: readonly string[];
  /** Descriptions of installed packages outside the supported range. */
  readonly unsupported: readonly string[];
}

function planNpmDependencies(cwd: string, publicDir: string, names: Iterable<string>): NpmPlan {
  const missing: string[] = [];
  const unsupported: string[] = [];
  if (!existsSync(join(cwd, 'package.json'))) return { missing, unsupported };
  const pkg = readPackageJson(cwd);
  const ranges = readRegistryIndex(publicDir)?.npmVersions ?? {};
  for (const name of names) {
    const range = ranges[name];
    if (!hasDependency(pkg, name)) {
      missing.push(range ? `${name}@${range}` : name);
      continue;
    }
    const version = range ? currentVersion(cwd, pkg, name) : null;
    if (version && !semver.satisfies(version, range, { includePrerelease: true })) {
      unsupported.push(`${name} ${version} (supported: ${range})`);
    }
  }
  return { missing, unsupported };
}

function printUnsupported(plan: NpmPlan): void {
  printFiles(
    'These npm packages are outside the versions Arc-NG supports, and were not changed:',
    '!',
    plan.unsupported,
  );
}

function printFiles(heading: string, marker: string, paths: readonly string[]): void {
  if (paths.length === 0) return;
  console.log(`\n${heading}`);
  for (const path of paths) console.log(`  ${marker} ${path}`);
}

async function cmdAdd(
  cwd: string,
  registries: Registries,
  names: readonly string[],
  flags: Record<string, string | boolean>,
): Promise<void> {
  if (names.length === 0) {
    throw new Error('Usage: arc-ng add <block or component>...');
  }

  const config = readArcConfig(cwd);
  const dryRun = flags['dry-run'] === true;
  const index = readRegistryIndex(registries.publicDir);
  const loadBlock = createBlockLoader(registries, config, flags);
  const blocks: BlockRegistryEntry[] = [];
  const components: string[] = [];
  // Everything is loaded before anything is written, so one wrong name changes nothing.
  for (const name of new Set(names)) {
    if (isComponent(index, name)) components.push(name);
    else blocks.push(await loadBlock(name));
  }
  const uiEntries = collectUiEntries(registries.publicDir, [
    ...blocks.flatMap((block) => block.dependencies.ui),
    ...components,
  ]);
  const npmDeps = collectNpmDependencies(blocks, uiEntries);

  const installer = new FileInstaller(cwd, flags['overwrite'] === true ? OVERWRITE_ALL : KEEP_EXISTING, dryRun);
  const npmPlan = planNpmDependencies(cwd, registries.publicDir, npmDeps);
  if (!dryRun && !flags['skip-install']) runNpmInstall(cwd, npmPlan.missing);
  installFiles(installer, cwd, config, blocks, uiEntries);

  if (!dryRun) {
    if (uiEntries.size > 0) updateUiBarrel(cwd, config.uiDir, uiEntries);
    // Enable spartan preset CSS if anything here depends on @spartan-ng/brain
    if (npmDeps.has('@spartan-ng/brain')) {
      const tokens = JSON.parse(
        readFileSync(join(registries.publicDir, 'tokens.json'), 'utf8'),
      ) as TokensRegistry;
      installer.amend(join(cwd, config.tokensFile), (css) => withSpartanPreset(css, tokens));
    }
    installer.saveLock();
  }

  const titles = [
    ...blocks.map((block) => `"${block.title}" (${block.tier})`),
    ...components.map((name) => `"${name}" (free component)`),
  ].join(', ');
  const written = installer.paths('created', 'updated');
  console.log(`\n${dryRun ? 'Would add' : 'Added'} ${titles}:`);
  for (const file of written) console.log(`  + ${file}`);
  if (written.length === 0) console.log('  No files needed changes.');
  if (dryRun) printFiles('Would install from npm:', '+', npmPlan.missing);
  printFiles(
    'These files are older than this version expects. Run "arc-ng update" to refresh them:',
    '~',
    installer.paths('outdated'),
  );
  printFiles(
    'Kept existing files that differ from the registry (pass --overwrite to replace them):',
    '!',
    installer.paths('edited', 'conflict'),
  );
  printUnsupported(npmPlan);
  if (dryRun) return;
  for (const { example } of blocks) {
    if (example) console.log(`\nUsage:\n${example}`);
  }
}

async function cmdUpdate(
  cwd: string,
  registries: Registries,
  requested: readonly string[],
  flags: Record<string, string | boolean>,
): Promise<void> {
  const index = readRegistryIndex(registries.publicDir);
  if (!index) throw new Error(`Registry index not found in "${registries.publicDir}".`);
  const config = readArcConfig(cwd);
  const dryRun = flags['dry-run'] === true;
  const isInstalled = (name: string) => existsSync(join(cwd, config.blocksDir, name));
  const installedUi = installedUiNames(cwd, registries.publicDir, config);

  for (const name of requested) {
    const component = isComponent(index, name);
    if (!component && !index.blocks.some((block) => block.name === name)) {
      throw new Error(`"${name}" not found. Run "arc-ng list" to see available blocks and components.`);
    }
    if (!(component ? installedUi.includes(name) : isInstalled(name))) {
      throw new Error(`"${name}" is not installed. Run "arc-ng add ${name}" first.`);
    }
  }

  const loadBlock = createBlockLoader(registries, config, flags);
  const blocks: BlockRegistryEntry[] = [];
  const skipped: string[] = [];
  const names = requested.length > 0
    ? requested.filter((name) => !isComponent(index, name))
    : index.blocks.map((b) => b.name).filter(isInstalled);
  for (const name of new Set(names)) {
    try {
      blocks.push(await loadBlock(name));
    } catch (err) {
      // One unavailable Pro block must not stop the others from updating.
      if (requested.length > 0) throw err;
      skipped.push(`${name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const uiNames = blocks.flatMap((block) => block.dependencies.ui);
  uiNames.push(...(requested.length > 0 ? requested.filter((name) => isComponent(index, name)) : installedUi));
  const uiEntries = collectUiEntries(registries.publicDir, uiNames);
  const npmDeps = collectNpmDependencies(blocks, uiEntries);

  // Edited files with nothing newer are left out, so --overwrite only touches files listed below.
  const replaceable = new Set<FileStatus>(['outdated']);
  if (flags['overwrite'] === true) replaceable.add('conflict');
  const installer = new FileInstaller(cwd, replaceable, dryRun);
  const npmPlan = planNpmDependencies(cwd, registries.publicDir, npmDeps);
  if (!dryRun && !flags['skip-install']) runNpmInstall(cwd, npmPlan.missing);
  installFiles(installer, cwd, config, blocks, uiEntries);

  let movedPageStyles = false;
  const tokensPath = join(cwd, config.tokensFile);
  if (existsSync(tokensPath)) {
    const tokens = JSON.parse(
      readFileSync(join(registries.publicDir, 'tokens.json'), 'utf8'),
    ) as TokensRegistry;
    const hadPageStyles = /@layer base\s*\{/.test(readFileSync(tokensPath, 'utf8'));
    const status = installer.write(tokensPath, tokensContent(tokensPath, tokens, npmDeps.has('@spartan-ng/brain')));
    const basePath = baseStylesPath(cwd, config);
    if (tokens.baseCss && existsSync(basePath)) installer.write(basePath, tokens.baseCss);
    else if (tokens.baseCss && hadPageStyles && status === 'updated') movedPageStyles = true;
  }

  if (installer.results.length === 0 && skipped.length === 0) {
    console.log('Nothing to update. Run "arc-ng add <name>" to install a block or component.');
    return;
  }

  if (!dryRun) {
    if (uiEntries.size > 0) updateUiBarrel(cwd, config.uiDir, uiEntries);
    installer.saveLock();
  }

  const updated = installer.paths('updated');
  const created = installer.paths('created');
  const conflicts = installer.paths('conflict');
  printFiles(dryRun ? 'Would update:' : 'Updated:', '~', updated);
  printFiles(dryRun ? 'Would add:' : 'Added:', '+', created);
  if (dryRun) printFiles('Would install from npm:', '+', npmPlan.missing);
  printFiles('Not updated, because these files have your edits or were installed without a lock file:', '!', conflicts);
  if (conflicts.length > 0) {
    console.log('\nTo take the new version of one file, delete it and run "arc-ng update" again.');
    console.log('To replace all files listed above, pass --overwrite. Your edits in them will be lost.');
  }
  if (movedPageStyles) {
    console.log('\nThe tokens file no longer styles your page background, text and fonts. To keep them, run "arc-ng init --base".');
  }
  printFiles('Skipped blocks:', '!', skipped);
  printUnsupported(npmPlan);
  if (updated.length + created.length + conflicts.length + skipped.length === 0) {
    console.log('Everything is up to date.');
  }
}

/** UI entries present in the app, including ones no installed block needs any more. */
function installedUiNames(cwd: string, publicDir: string, config: ArcConfig): string[] {
  return readdirSync(join(publicDir, 'ui'))
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(readFileSync(join(publicDir, 'ui', file), 'utf8')) as UiRegistryEntry)
    .filter((entry) => entry.files.some((file) => existsSync(uiFileDest(cwd, config, entry, file))))
    .map((entry) => entry.name);
}

export async function runCli(argv: readonly string[]): Promise<number> {
  try {
    return await dispatch(argv);
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }
}

async function dispatch(argv: readonly string[]): Promise<number> {
  const { command, positional, flags } = parseArgs(argv);
  const cwd = typeof flags['cwd'] === 'string' ? resolve(flags['cwd']) : process.cwd();
  const publicRegistryDir = resolvePublicRegistryDir(flags);
  const registries: Registries = {
    publicDir: publicRegistryDir,
    privateDir: resolvePrivateRegistryDir(flags),
  };

  if (flags['version']) {
    console.log(CLI_VERSION);
    return 0;
  }
  if (!command || flags['help']) {
    console.log(`arc-ng v${CLI_VERSION}`);
    console.log('');
    console.log('Usage:');
    console.log('  arc-ng init                  Add Arc-NG design tokens and Tailwind v4 setup');
    console.log('  arc-ng list                  List all available blocks and tiers');
    console.log('  arc-ng add <name...>         Copy blocks or components and their dependencies into your app');
    console.log('  arc-ng update [name...]      Update installed files you have not edited');
    console.log('  arc-ng login <license-key>   Validate and save a Pro license key in your home folder');
    console.log('');
    console.log('Options:');
    console.log('  --project <name>             Application to set up, if the workspace has several (init)');
    console.log('  --base                       Add page styles too: background, text colour and fonts (init)');
    console.log('  --overwrite                  Replace existing files that differ (init, add, update)');
    console.log('  --dry-run                    Show what would change without writing (add, update)');
    console.log('  --skip-install               Do not run npm install (init, add, update)');
    return 0;
  }

  switch (command) {
    case 'init':
      await cmdInit(cwd, publicRegistryDir, flags);
      return 0;
    case 'list':
      cmdList(publicRegistryDir);
      return 0;
    case 'login':
      await cmdLogin(cwd, positional[0]);
      return 0;
    case 'add':
      await cmdAdd(cwd, registries, positional, flags);
      return 0;
    case 'update':
      await cmdUpdate(cwd, registries, positional, flags);
      return 0;
    default:
      console.error(`Unknown command: "${command}". Run "arc-ng --help" for usage.`);
      return 1;
  }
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
  runCli(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
