#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const CLI_VERSION = '0.0.1';

interface ArcConfig {
  uiDir: string;
  blocksDir: string;
  tokensFile: string;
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
}

interface RegistryIndex {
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

const DEFAULT_CONFIG: ArcConfig = {
  uiDir: 'src/app/ui',
  blocksDir: 'src/app/blocks',
  tokensFile: 'src/arc-tokens.css',
};

/** Flags that never take a value, so `add --overwrite <block>` parses correctly. */
const BOOLEAN_FLAGS: ReadonlySet<string> = new Set(['overwrite', 'skip-install']);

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
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!BOOLEAN_FLAGS.has(key) && next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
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

function readArcConfig(cwd: string): ArcConfig {
  const configPath = join(cwd, '.arc-ng.json');
  if (!existsSync(configPath)) return { ...DEFAULT_CONFIG };
  const parsed = JSON.parse(readFileSync(configPath, 'utf8')) as Partial<ArcConfig>;
  return {
    uiDir: parsed.uiDir ?? DEFAULT_CONFIG.uiDir,
    blocksDir: parsed.blocksDir ?? DEFAULT_CONFIG.blocksDir,
    tokensFile: parsed.tokensFile ?? DEFAULT_CONFIG.tokensFile,
    ...(parsed.licenseKey ? { licenseKey: parsed.licenseKey } : {}),
  };
}

function writeArcConfig(cwd: string, config: ArcConfig): void {
  writeFileSync(join(cwd, '.arc-ng.json'), JSON.stringify(config, null, 2) + '\n', 'utf8');
  ensureGitignoreHasArcConfig(cwd);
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

function runNpmInstall(cwd: string, packages: readonly string[]): void {
  if (packages.length === 0) return;
  console.log(`Installing dependencies: ${packages.join(', ')}...`);
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npmCmd, ['install', ...packages], {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    throw new Error(`npm install failed for: ${packages.join(', ')}`);
  }
}

export async function validateLicenseKey(
  licenseKey: string,
): Promise<{ valid: boolean; error?: string }> {
  try {
    const body = new URLSearchParams({ license_key: licenseKey });
    const response = await fetch('https://api.lemonsqueezy.com/v1/licenses/validate', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
    const data = (await response.json()) as { valid?: boolean; error?: string };
    if (!response.ok || !data.valid) {
      return { valid: false, error: data.error ?? `License validation failed (HTTP ${response.status}).` };
    }
    return { valid: true };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Unable to reach Lemon Squeezy license API.',
    };
  }
}

function ensureStylesImports(stylesPath: string, tokensRelativePath: string): void {
  const twImport = '@import "tailwindcss";';
  const tokenImport = `@import "${tokensRelativePath}";`;
  const current = existsSync(stylesPath) ? readFileSync(stylesPath, 'utf8') : '';
  const additions: string[] = [];
  if (!current.includes(twImport)) additions.push(twImport);
  if (!current.includes(tokenImport)) additions.push(tokenImport);
  if (additions.length === 0) return;
  mkdirSync(dirname(stylesPath), { recursive: true });
  writeFileSync(stylesPath, `${additions.join('\n')}\n${current}`, 'utf8');
}

function ensureSpartanPresetInTokens(tokensPath: string, presetImport: string): void {
  if (!existsSync(tokensPath)) return;
  const content = readFileSync(tokensPath, 'utf8');
  if (content.includes(presetImport)) return;
  writeFileSync(tokensPath, `${presetImport}\n\n${content}`, 'utf8');
}

function rewriteRelativeImport(fromFile: string, toPathWithoutExt: string): string {
  const rel = toPosix(relative(dirname(fromFile), toPathWithoutExt));
  return rel.startsWith('.') ? rel : `./${rel}`;
}

type WriteResult = 'created' | 'overwritten' | 'unchanged' | 'kept';

/** Writes a registry file, keeping an existing file that differs unless `overwrite` is set. */
function writeRegistryFile(dest: string, content: string, overwrite: boolean): WriteResult {
  const exists = existsSync(dest);
  if (exists) {
    const normalize = (s: string) => s.replaceAll('\r\n', '\n');
    if (normalize(readFileSync(dest, 'utf8')) === normalize(content)) return 'unchanged';
    if (!overwrite) return 'kept';
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, content, 'utf8');
  return exists ? 'overwritten' : 'created';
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

async function cmdInit(
  cwd: string,
  registryDir: string,
  skipInstall: boolean,
  overwrite: boolean,
): Promise<void> {
  if (!existsSync(join(cwd, 'angular.json')) || !existsSync(join(cwd, 'package.json'))) {
    throw new Error(`No Angular workspace found at "${cwd}". Run this inside an Angular project root.`);
  }

  const tokensPath = join(registryDir, 'tokens.json');
  if (!existsSync(tokensPath)) {
    throw new Error(`Registry tokens not found at "${tokensPath}". Run npm run build:registry first.`);
  }
  const tokens = JSON.parse(readFileSync(tokensPath, 'utf8')) as TokensRegistry;
  const config = readArcConfig(cwd);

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

  // Tokens file
  const targetTokens = join(cwd, config.tokensFile);
  const tokensResult = writeRegistryFile(targetTokens, tokens.tokensCss, overwrite);
  console.log(
    tokensResult === 'kept'
      ? `Kept existing ${config.tokensFile} (pass --overwrite to replace it).`
      : `Wrote ${config.tokensFile}`,
  );

  // Wire src/styles.css
  const stylesPath = join(cwd, 'src', 'styles.css');
  const relTokens = rewriteRelativeImport(stylesPath, targetTokens);
  ensureStylesImports(stylesPath, relTokens);
  console.log('Updated src/styles.css with Tailwind v4 and Arc-NG tokens.');

  // Persist .arc-ng.json & protect in .gitignore
  writeArcConfig(cwd, config);
  console.log('Created .arc-ng.json (added to .gitignore).');

  // Ensure Tailwind v4 packages
  if (!skipInstall) {
    const pkg = readPackageJson(cwd);
    const missing = ['tailwindcss', '@tailwindcss/postcss', 'postcss'].filter((p) => !hasDependency(pkg, p));
    runNpmInstall(cwd, missing);
  }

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
  const config = readArcConfig(cwd);
  writeArcConfig(cwd, { ...config, licenseKey });
  console.log('License key saved to .arc-ng.json (ignored by git).');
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
}

async function cmdAdd(
  cwd: string,
  publicRegistryDir: string,
  privateRegistryDir: string,
  blockName: string | undefined,
  flags: Record<string, string | boolean>,
): Promise<void> {
  if (!blockName) {
    throw new Error('Usage: arc-ng add <block>');
  }

  const indexPath = join(publicRegistryDir, 'index.json');
  const index = existsSync(indexPath)
    ? (JSON.parse(readFileSync(indexPath, 'utf8')) as RegistryIndex)
    : null;
  const meta = index?.blocks.find((b) => b.name === blockName);

  const publicBlockPath = join(publicRegistryDir, `${blockName}.json`);
  const isPro = meta?.tier === 'pro' || (!existsSync(publicBlockPath) && meta !== undefined);
  const config = readArcConfig(cwd);

  let blockPath = publicBlockPath;
  if (isPro) {
    const key =
      (typeof flags['key'] === 'string' ? flags['key'] : undefined) ??
      process.env['ARC_NG_LICENSE_KEY'] ??
      config.licenseKey;
    if (!key) {
      throw new Error(
        `"${blockName}" is a Pro block. Activate a license with "arc-ng login <license-key>", pass --key <key>, or set ARC_NG_LICENSE_KEY.`,
      );
    }
    const check = await validateLicenseKey(key);
    if (!check.valid) {
      throw new Error(`License validation failed for Pro block "${blockName}": ${check.error}`);
    }
    blockPath = join(privateRegistryDir, `${blockName}.json`);
    if (!existsSync(blockPath)) {
      throw new Error(
        `Pro block "${blockName}" is not available in private registry "${privateRegistryDir}". Configure ARC_NG_PRIVATE_REGISTRY (remote License API arrives in Stage 5).`,
      );
    }
  } else if (!existsSync(blockPath)) {
    throw new Error(
      `Block "${blockName}" not found in registry "${publicRegistryDir}". Run "arc-ng list" to see available blocks.`,
    );
  }

  const block = JSON.parse(readFileSync(blockPath, 'utf8')) as BlockRegistryEntry;

  // Recursively collect UI dependencies
  const uiMap = new Map<string, UiRegistryEntry>();
  const queue = [...block.dependencies.ui];
  while (queue.length > 0) {
    const name = queue.shift()!;
    if (uiMap.has(name)) continue;
    const uiPath = join(publicRegistryDir, 'ui', `${name}.json`);
    if (!existsSync(uiPath)) continue;
    const uiEntry = JSON.parse(readFileSync(uiPath, 'utf8')) as UiRegistryEntry;
    uiMap.set(name, uiEntry);
    for (const dep of uiEntry.uiDependencies) {
      if (!uiMap.has(dep)) queue.push(dep);
    }
  }

  const uiBarrelTarget = join(cwd, config.uiDir, 'index');
  const overwrite = flags['overwrite'] === true;
  const copiedFiles: string[] = [];
  const keptFiles: string[] = [];
  const copyFile = (dest: string, content: string): void => {
    const result = writeRegistryFile(dest, content, overwrite);
    if (result === 'unchanged') return;
    (result === 'kept' ? keptFiles : copiedFiles).push(toPosix(relative(cwd, dest)));
  };

  // Copy UI primitives and helm components
  for (const uiEntry of uiMap.values()) {
    for (const file of uiEntry.files) {
      const dest =
        uiEntry.kind === 'primitive'
          ? join(cwd, config.uiDir, file.path)
          : join(cwd, config.uiDir, 'helm', uiEntry.name, file.path);
      const rewritten = file.content.replace(
        /from\s+(['"])@arc-ng\/ui\/([a-z0-9-]+)\1/g,
        (_match, quote: string, sub: string) => {
          const target = join(cwd, config.uiDir, 'helm', sub, 'src', 'index');
          return `from ${quote}${rewriteRelativeImport(dest, target)}${quote}`;
        },
      );
      copyFile(dest, rewritten);
    }
  }

  if (uiMap.size > 0) {
    updateUiBarrel(cwd, config.uiDir, uiMap);
  }

  // Copy block files with @arc-ng/ui rewritten to local barrel
  for (const file of block.files) {
    const dest = join(cwd, config.blocksDir, block.name, file.path);
    const relUi = rewriteRelativeImport(dest, uiBarrelTarget);
    const rewritten = file.content
      .replace(/from\s+(['"])@arc-ng\/ui\1/g, `from $1${relUi}$1`)
      .replace(/from\s+(['"])@arc-ng\/ui\/([a-z0-9-]+)\1/g, (_m, q: string, sub: string) => {
        const target = join(cwd, config.uiDir, 'helm', sub, 'src', 'index');
        return `from ${q}${rewriteRelativeImport(dest, target)}${q}`;
      });
    copyFile(dest, rewritten);
  }

  // Enable spartan preset CSS if this block depends on @spartan-ng/brain
  const allNpmDeps = new Set<string>(block.dependencies.npm);
  for (const uiEntry of uiMap.values()) {
    for (const dep of uiEntry.npmDependencies) allNpmDeps.add(dep);
  }
  if (allNpmDeps.has('@spartan-ng/brain')) {
    const tokensJson = JSON.parse(
      readFileSync(join(publicRegistryDir, 'tokens.json'), 'utf8'),
    ) as TokensRegistry;
    ensureSpartanPresetInTokens(join(cwd, config.tokensFile), tokensJson.spartanPresetImport);
  }

  // Install missing npm deps
  if (!flags['skip-install'] && allNpmDeps.size > 0 && existsSync(join(cwd, 'package.json'))) {
    const pkg = readPackageJson(cwd);
    const missing = [...allNpmDeps].filter((p) => !hasDependency(pkg, p));
    runNpmInstall(cwd, missing);
  }

  console.log(`\nAdded "${block.title}" (${block.tier}):`);
  for (const file of copiedFiles) {
    console.log(`  + ${file}`);
  }
  if (copiedFiles.length === 0) console.log('  No files needed changes.');
  if (keptFiles.length > 0) {
    console.log('\nKept existing files that differ from the registry (pass --overwrite to replace them):');
    for (const file of keptFiles) {
      console.log(`  ! ${file}`);
    }
  }
  if (block.example) {
    console.log(`\nUsage:\n${block.example}`);
  }
}

export async function runCli(argv: readonly string[]): Promise<number> {
  const { command, positional, flags } = parseArgs(argv);
  const cwd = typeof flags['cwd'] === 'string' ? resolve(flags['cwd']) : process.cwd();
  const publicRegistryDir = resolvePublicRegistryDir(flags);
  const privateRegistryDir = resolvePrivateRegistryDir(flags);

  if (!command || command === '--help' || command === '-h') {
    console.log(`arc-ng v${CLI_VERSION}`);
    console.log('');
    console.log('Usage:');
    console.log('  arc-ng init                  Add Arc-NG design tokens and Tailwind v4 setup');
    console.log('  arc-ng list                  List all available blocks and tiers');
    console.log('  arc-ng add <block>           Copy a block and its dependencies into your app');
    console.log('  arc-ng login <license-key>   Validate and save a Pro license key to .arc-ng.json');
    console.log('');
    console.log('Options:');
    console.log('  --overwrite                  Replace existing files that differ (init, add)');
    console.log('  --skip-install               Do not run npm install (init, add)');
    return 0;
  }

  try {
    switch (command) {
      case 'init':
        await cmdInit(cwd, publicRegistryDir, flags['skip-install'] === true, flags['overwrite'] === true);
        return 0;
      case 'list':
        cmdList(publicRegistryDir);
        return 0;
      case 'login':
        await cmdLogin(cwd, positional[0]);
        return 0;
      case 'add':
        await cmdAdd(cwd, publicRegistryDir, privateRegistryDir, positional[0], flags);
        return 0;
      default:
        console.error(`Unknown command: "${command}". Run "arc-ng --help" for usage.`);
        return 1;
    }
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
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
