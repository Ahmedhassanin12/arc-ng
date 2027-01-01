// Runs against build output: `npm run build` first.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  appendFileSync,
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const cli = fileURLToPath(new URL('../dist/index.js', import.meta.url));
const SKELETON = 'src/app/ui/helm/skeleton/src/lib/hlm-skeleton.ts';
const BLOCK = 'src/app/blocks/stats-overview/stats-overview.ts';
const BARREL = 'src/app/ui/index.ts';
const TOKENS = 'src/arc-tokens.css';
const COUNT_UP = 'src/app/ui/count-up.ts';
const LOCK = 'arc-ng.lock.json';
const EDIT = '\n// my edit\n';
const NEWER = '\n/* newer version */\n';

const application = (root, ...styles) => ({
  projectType: 'application',
  root,
  sourceRoot: root ? `${root}/src` : 'src',
  architect: { build: { options: { styles } } },
});
const workspace = (projects) => JSON.stringify({ version: 1, projects }, null, 2) + '\n';

function createApp(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'arc-ng-cli-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'src'));
  writeFileSync(join(cwd, 'angular.json'), workspace({ app: application('', 'src/styles.css') }));
  writeFileSync(join(cwd, 'src/styles.css'), '');
  writeFileSync(join(cwd, 'package.json'), '{}');
  // Keeps the tests away from the real home folder and any saved license key.
  const home = join(cwd, 'home');
  const env = { ...process.env, ARC_NG_LICENSE_KEY: '', HOME: home, USERPROFILE: home };
  const spawn = (...args) =>
    spawnSync(process.execPath, [cli, ...args, '--skip-install'], { cwd, env, encoding: 'utf8' });
  const run = (...args) => {
    const result = spawn(...args);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  return {
    cwd,
    env,
    run,
    spawn,
    read: (f) => readFileSync(join(cwd, f), 'utf8'),
    edit: (f) => appendFileSync(join(cwd, f), EDIT),
    remove: (f) => rmSync(join(cwd, f), { recursive: true }),
    has: (f) => existsSync(join(cwd, f)),
    write: (f, content) => {
      mkdirSync(join(cwd, f, '..'), { recursive: true });
      writeFileSync(join(cwd, f), content);
    },
  };
}

/** Copies the bundled registry and appends a marker to the named entries, as a later release would. */
function createNewerRegistry(t, ...entries) {
  const dir = mkdtempSync(join(tmpdir(), 'arc-ng-registry-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(fileURLToPath(new URL('../registry-public', import.meta.url)), dir, { recursive: true });
  for (const entry of entries) {
    const path = join(dir, `${entry}.json`);
    const data = JSON.parse(readFileSync(path, 'utf8'));
    if (entry === 'tokens') data.tokensCss += NEWER;
    else data.files = data.files.map((file) => ({ ...file, content: file.content + NEWER }));
    writeFileSync(path, JSON.stringify(data));
  }
  return dir;
}

const NEW_ENTRIES = ['ui/count-up', 'ui/skeleton', 'stats-overview', 'tokens'];

function createInstalledApp(t) {
  const app = createApp(t);
  app.run('init');
  app.run('add', 'stats-overview');
  return app;
}

test('init and add keep edited files and report them', (t) => {
  const app = createApp(t);
  app.run('init');
  app.run('add', 'stats-overview');
  for (const file of [SKELETON, BLOCK, BARREL, TOKENS]) app.edit(file);

  app.run('init');
  const output = app.run('add', 'stats-overview');
  app.run('add', 'activity-feed');

  for (const file of [SKELETON, BLOCK, BARREL, TOKENS]) assert.ok(app.read(file).includes(EDIT), file);
  assert.ok(output.includes(`! ${SKELETON}`));
  assert.ok(output.includes(`! ${BLOCK}`));
  assert.ok(app.read(BARREL).includes("'./helm/button/src/index'"));
});

test('add installs a single component with what it needs, and list shows it', (t) => {
  const app = createApp(t);
  app.run('init');
  app.run('add', 'dialog');
  assert.ok(app.has('src/app/ui/helm/dialog/src/index.ts'));
  assert.ok(app.has('src/app/ui/helm/button/src/index.ts'));
  assert.match(app.read(BARREL), /dialog/);
  assert.match(app.run('list'), /Components, all free \(47\)[\s\S]*dialog/);
});

const IMPORTS = '@import "tailwindcss";\n@import "./arc-tokens.css";\n';
const BASE_IMPORT = '@import "./arc-base.css";\n';
const BASE = 'src/arc-base.css';

test('init sets up the stylesheet the app loads, once', (t) => {
  const app = createApp(t);
  app.write('src/styles.css', 'body { margin: 0; }\n');
  app.run('init');
  app.run('init');
  assert.equal(app.read('src/styles.css'), IMPORTS + 'body { margin: 0; }\n');
});

test('init adds page styles only to an app that has none, or on request', (t) => {
  const fresh = createApp(t);
  fresh.write('src/styles.css', '/* You can add global styles to this file */\n');
  fresh.run('init');
  fresh.run('init');
  assert.equal(fresh.read('src/styles.css').split(BASE_IMPORT).length, 2);
  assert.match(fresh.read(BASE), /body \{/);

  const styled = createApp(t);
  styled.write('src/styles.css', 'body { margin: 0; }\n');
  assert.match(styled.run('init'), /init --base/);
  assert.ok(!styled.has(BASE));
  styled.run('init', '--base');
  assert.equal(styled.read('src/styles.css'), IMPORTS + BASE_IMPORT + 'body { margin: 0; }\n');
});

test('update says when page styles have left the tokens file', (t) => {
  const app = createApp(t);
  app.write('src/styles.css', 'body { margin: 0; }\n');
  app.run('init');
  const old = '@layer base { body { color: red; } }\n';
  app.write(TOKENS, old);
  const lock = JSON.parse(app.read(LOCK));
  lock.files[TOKENS] = createHash('sha256').update(old).digest('hex');
  app.write(LOCK, JSON.stringify(lock));
  assert.match(app.run('update'), /init --base/);
  app.run('init', '--base');
  assert.doesNotMatch(app.run('update'), /init --base/);
});

test('init keeps an existing Tailwind import and puts the tokens after it', (t) => {
  const app = createApp(t);
  for (const existing of ["@import 'tailwindcss';", '@import "tailwindcss" source("../lib");', '@import url("tailwindcss");']) {
    app.write('src/styles.css', `/* @import "tailwindcss"; */\n${existing}\n\nbody { margin: 0; }\n`);
    app.run('init');
    assert.equal(
      app.read('src/styles.css'),
      `/* @import "tailwindcss"; */\n${existing}\n@import "./arc-tokens.css";\n\nbody { margin: 0; }\n`,
    );
  }
});

test('init gives a Sass app its own stylesheet and adds it to angular.json', (t) => {
  const app = createApp(t);
  app.write('angular.json', workspace({ app: application('', 'src/styles.scss') }));
  app.write('src/styles.scss', '@use "tailwindcss";\n$brand: red;\n');
  const output = app.run('init');
  app.run('init');

  assert.equal(app.read('src/arc-ng.css'), IMPORTS);
  assert.equal(app.read('src/styles.scss'), '@use "tailwindcss";\n$brand: red;\n');
  assert.ok(!app.has('src/styles.css') || app.read('src/styles.css') === '');
  assert.equal(app.read('angular.json'), workspace({ app: application('', 'src/arc-ng.css', 'src/styles.scss') }));
  assert.match(output, /Remove the Tailwind import from src\/styles\.scss/);
});

test('init leaves an angular.json with comments alone and says what to add', (t) => {
  const app = createApp(t);
  const json = '// ours\n' + workspace({ app: application('', 'src/styles.scss') }).replace('"version": 1,', '"version": 1, /* https://x */');
  app.write('angular.json', json);
  app.write('src/styles.scss', '');
  assert.match(app.run('init'), /Add "src\/arc-ng\.css" as the first entry of "styles"/);
  assert.equal(app.read('angular.json'), json);
});

test('init asks which application to set up, and installs into it', (t) => {
  const app = createApp(t);
  const projects = { shop: application('apps/shop', 'apps/shop/src/styles.css'), admin: application('apps/admin', 'apps/admin/src/styles.css') };
  app.write('angular.json', workspace(projects));
  app.write('apps/admin/src/styles.css', '');
  const { status, stderr } = app.spawn('init');
  assert.equal(status, 1);
  assert.match(stderr, /shop, admin.*--project/);
  assert.ok(!app.has('.arc-ng.json') && !app.has('.postcssrc.json'));
  assert.match(app.spawn('init', '--project', 'nope').stderr, /no application "nope"/);

  app.run('init', '--project=admin');
  app.run('add', 'badge');
  assert.equal(app.read('apps/admin/src/styles.css'), IMPORTS + BASE_IMPORT);
  assert.ok(app.has('apps/admin/src/app/ui/helm/badge/src/index.ts'));
});

test('add installs every name it is given, or nothing if one is wrong', (t) => {
  const app = createApp(t);
  app.run('init');
  assert.equal(app.spawn('add', 'badge', 'nope').status, 1);
  assert.ok(!app.has('src/app/ui'));

  app.run('add', 'badge', 'tooltip', 'stats-overview');
  assert.ok(app.has(BLOCK));
  for (const name of ['badge', 'tooltip']) assert.ok(app.has(`src/app/ui/helm/${name}/src/index.ts`), name);
});

test('add --dry-run lists the files and writes nothing', (t) => {
  const app = createApp(t);
  app.run('init');
  const before = [TOKENS, LOCK].map(app.read);
  const output = app.run('add', 'stats-overview', '--dry-run');
  assert.ok(output.includes(`+ ${BLOCK}`));
  assert.match(output, /Would install from npm:[\s\S]*@spartan-ng\/brain/);
  assert.ok(!app.has('src/app'));
  assert.deepEqual([TOKENS, LOCK].map(app.read), before);
});

test('options that are unknown or do not apply stop the command', (t) => {
  const app = createApp(t);
  assert.match(app.spawn('add', 'badge', '--dryrun').stderr, /Unknown option "--dryrun"/);
  assert.match(app.spawn('add', 'badge', '--cwd').stderr, /--cwd needs a value/);
  assert.match(app.spawn('init', '--dry-run').stderr, /not with "init"/);
  assert.ok(!app.has('src/app') && !app.has('.postcssrc.json'));
  assert.match(app.run('add', '--help'), /Usage:/);
});

test('update can be limited to one component', (t) => {
  const app = createInstalledApp(t);
  const registry = createNewerRegistry(t, 'ui/count-up', 'ui/skeleton');
  app.run('update', 'skeleton', '--registry', registry);
  assert.ok(app.read(SKELETON).includes(NEWER));
  assert.ok(!app.read(COUNT_UP).includes(NEWER));
  assert.match(app.spawn('update', 'slider').stderr, /"slider" is not installed/);
  assert.match(app.spawn('update', 'nope').stderr, /"nope" not found/);
});

test('add --overwrite replaces edited files, wherever the flag is placed', (t) => {
  const app = createApp(t);
  app.run('init');
  app.run('add', 'stats-overview');
  app.edit(SKELETON);
  app.run('add', '--overwrite', 'stats-overview');
  assert.ok(!app.read(SKELETON).includes(EDIT));
});

test('update refreshes untouched files and keeps edited ones', (t) => {
  const app = createInstalledApp(t);
  app.edit(SKELETON);
  const registry = createNewerRegistry(t, ...NEW_ENTRIES);
  const output = app.run('update', '--registry', registry);

  for (const file of [COUNT_UP, BLOCK, TOKENS]) assert.ok(app.read(file).includes(NEWER), file);
  assert.ok(app.read(TOKENS).includes('hlm-tailwind-preset.css'));
  assert.ok(app.read(SKELETON).includes(EDIT));
  assert.ok(!app.read(SKELETON).includes(NEWER));
  assert.ok(output.includes(`! ${SKELETON}`));

  // Deleting a listed file is the documented way to take its new version.
  app.remove(SKELETON);
  app.run('update', '--registry', registry);
  assert.ok(app.read(SKELETON).includes(NEWER));
  assert.match(app.run('update', '--registry', registry), /Everything is up to date/);
});

test('update --overwrite replaces only edited files that have a newer version', (t) => {
  const app = createInstalledApp(t);
  app.edit(SKELETON);
  app.edit(BLOCK);
  app.run('update', '--overwrite', '--registry', createNewerRegistry(t, 'ui/skeleton'));
  assert.ok(!app.read(SKELETON).includes(EDIT));
  assert.ok(app.read(BLOCK).includes(EDIT));
});

test('update says nothing about edited files that are otherwise current', (t) => {
  const app = createInstalledApp(t);
  app.edit(SKELETON);
  assert.match(app.run('update'), /Everything is up to date/);
});

test('update --dry-run changes nothing', (t) => {
  const app = createInstalledApp(t);
  const before = [COUNT_UP, LOCK].map(app.read);
  const output = app.run('update', '--dry-run', '--registry', createNewerRegistry(t, ...NEW_ENTRIES));
  assert.ok(output.includes(`~ ${COUNT_UP}`));
  assert.deepEqual([COUNT_UP, LOCK].map(app.read), before);
});

test('update can be limited to one block and rejects ones that are not installed', (t) => {
  const app = createInstalledApp(t);
  app.run('add', 'activity-feed');
  const registry = createNewerRegistry(t, 'stats-overview', 'activity-feed');
  app.run('update', 'activity-feed', '--registry', registry);
  assert.ok(app.read('src/app/blocks/activity-feed/activity-feed.ts').includes(NEWER));
  assert.ok(!app.read(BLOCK).includes(NEWER));
  assert.match(app.spawn('update', 'pricing-picker').stderr, /is not installed/);
});

test('update does not bring back a removed block, and a locked Pro block does not stop it', (t) => {
  const app = createInstalledApp(t);
  app.remove('src/app/blocks/stats-overview');
  mkdirSync(join(app.cwd, 'src/app/blocks/kanban-board'), { recursive: true });
  const output = app.run('update', '--registry', createNewerRegistry(t, 'ui/count-up'));
  assert.ok(!app.has(BLOCK));
  assert.ok(app.read(COUNT_UP).includes(NEWER));
  assert.match(output, /Skipped blocks:[\s\S]*kanban-board/);
});

test('files installed before the lock file existed are kept', (t) => {
  const app = createInstalledApp(t);
  app.remove(LOCK);
  const output = app.run('update', '--registry', createNewerRegistry(t, 'ui/skeleton'));
  assert.ok(output.includes(`! ${SKELETON}`));
  assert.ok(!app.read(SKELETON).includes(NEWER));
  assert.ok(app.read(LOCK).includes(BLOCK));
});

test('add points out untouched files that are older than the new block needs', (t) => {
  const app = createInstalledApp(t);
  const output = app.run('add', 'pricing-picker', '--registry', createNewerRegistry(t, 'ui/count-up'));
  assert.match(output, /Run "arc-ng update"/);
  assert.ok(output.includes(`~ ${COUNT_UP}`));
  assert.ok(!app.read(COUNT_UP).includes(NEWER));
});

/** A registry whose tokens have one more colour, set for light, dark and Tailwind. */
function createRegistryWithNewToken(t) {
  const dir = createNewerRegistry(t);
  const path = join(dir, 'tokens.json');
  const data = JSON.parse(readFileSync(path, 'utf8'));
  data.tokensCss = data.tokensCss
    .replace('  :root,\n  .light {', '$&\n    /* --not-a-token: 1; */\n    --new-tone: oklch(0 0 0 / 0.1);')
    .replace('    color-scheme: dark;', '$&\n    --new-tone: oklch(1 0 0 / 0.1);')
    .replace('@theme inline {', '$&\n  --color-new-tone: var(--new-tone);');
  assert.equal(data.tokensCss.split('--new-tone:').length, 3);
  writeFileSync(path, JSON.stringify(data));
  return dir;
}

const NEW_TOKEN_LINES = [
  ':root, .light { --new-tone: oklch(0 0 0 / 0.1); }',
  '.dark { --new-tone: oklch(1 0 0 / 0.1); }',
  '@theme inline { --color-new-tone: var(--new-tone); }',
];

test('add and update name the lines an edited tokens file lacks, until they are added', (t) => {
  const app = createInstalledApp(t);
  app.edit(TOKENS);
  const before = app.read(TOKENS);
  const registry = createRegistryWithNewToken(t);
  const commands = [['add', 'pricing-picker'], ['add', 'pricing-picker', '--dry-run'], ['update'], ['update', '--dry-run']];
  for (const command of commands) {
    const output = app.run(...command, '--registry', registry);
    const lines = output.split(/\r?\n/).filter((line) => line.includes('new-tone'));
    assert.deepEqual(lines, NEW_TOKEN_LINES.map((line) => `  + ${line}`), command.join(' '));
    assert.ok(!output.includes('not-a-token'));
  }
  assert.equal(app.read(TOKENS), before);

  app.write(TOKENS, before + NEW_TOKEN_LINES[0] + '\n' + NEW_TOKEN_LINES[2] + '\n');
  const darkOnly = app.run('update', '--registry', registry).split(/\r?\n/).filter((line) => line.includes('new-tone'));
  assert.deepEqual(darkOnly, [`  + ${NEW_TOKEN_LINES[1]}`]);

  app.write(TOKENS, before + NEW_TOKEN_LINES.join('\n'));
  for (const command of commands) assert.doesNotMatch(app.run(...command, '--registry', registry), /new-tone|lacks names/);
});

test('add points to update when an untouched tokens file lacks a name', (t) => {
  const app = createInstalledApp(t);
  const registry = createRegistryWithNewToken(t);
  const output = app.run('add', 'pricing-picker', '--registry', registry);
  assert.match(output, /Run "arc-ng update"/);
  assert.ok(output.includes(`~ ${TOKENS}`));
  assert.doesNotMatch(output, /new-tone/);
  assert.doesNotMatch(app.run('update', '--registry', registry), /lacks names/);
  assert.ok(app.read(TOKENS).includes('--new-tone'));
  assert.ok(!app.run('add', 'pricing-picker', '--registry', registry).includes(TOKENS));
});

/**
 * Runs the CLI with a stand-in for npm, so nothing is downloaded. It records its arguments, and
 * the files in `src` at that moment.
 */
function runWithFakeNpm(app, args, { fails = false, manager = 'npm' } = {}) {
  const bin = join(app.cwd, 'bin');
  mkdirSync(bin, { recursive: true });
  writeFileSync(
    join(bin, 'npm.js'),
    `const { readdirSync, readFileSync, writeFileSync } = require('node:fs');
    writeFileSync('npm-call.json', JSON.stringify({
      args: process.argv.slice(2),
      files: readdirSync('src', { recursive: true }),
      styles: readFileSync('src/styles.css', 'utf8'),
    }));
    process.exitCode = ${fails ? 1 : 0};`,
  );
  writeFileSync(join(bin, `${manager}.cmd`), `@"${process.execPath}" "%~dp0npm.js" %*\r\n`);
  writeFileSync(join(bin, manager), `#!/bin/sh\nexec "${process.execPath}" "$(dirname "$0")/npm.js" "$@"\n`);
  chmodSync(join(bin, manager), 0o755);
  const { PATH, Path, ...rest } = app.env;
  const env = { ...rest, PATH: bin + delimiter + (PATH ?? Path) };
  const result = spawnSync(process.execPath, [cli, ...args], { cwd: app.cwd, env, encoding: 'utf8' });
  return { ...result, npm: app.has('npm-call.json') ? JSON.parse(app.read('npm-call.json')) : null };
}

test('npm receives version ranges intact, and Node prints no warning', (t) => {
  const { status, stderr, npm } = runWithFakeNpm(createApp(t), ['add', 'stats-overview']);
  assert.equal(status, 0, stderr);
  assert.equal(stderr, '');

  const [command, ...specs] = npm.args;
  const { npmVersions } = JSON.parse(readFileSync(new URL('../registry-public/index.json', import.meta.url), 'utf8'));
  assert.equal(command, 'install');
  assert.ok(specs.includes(`@spartan-ng/brain@${npmVersions['@spartan-ng/brain']}`), specs.join(' '));
  for (const spec of specs) assert.match(spec, /^@?[^@]+@[\^~]/);
});

test('packages are installed with the package manager of the project', (t) => {
  const byLockFile = createApp(t);
  byLockFile.write('pnpm-lock.yaml', '');
  byLockFile.write('pnpm-workspace.yaml', '');
  const pnpm = runWithFakeNpm(byLockFile, ['add', 'badge'], { manager: 'pnpm' });
  assert.equal(pnpm.status, 0, pnpm.stderr);
  assert.deepEqual(pnpm.npm.args.slice(0, 2), ['add', '--workspace-root']);
  assert.ok(pnpm.npm.args.some((arg) => arg.startsWith('@spartan-ng/brain@^')), pnpm.npm.args.join(' '));

  // package.json wins over a leftover lock file.
  const byField = createApp(t);
  byField.write('package.json', '{ "packageManager": "yarn@4.9.0" }');
  byField.write('package-lock.json', '{}');
  const yarn = runWithFakeNpm(byField, ['add', 'badge'], { manager: 'yarn' });
  assert.equal(yarn.status, 0, yarn.stderr);
  assert.equal(yarn.npm.args[0], 'add');

  assert.match(byField.run('add', 'dialog'), /Run this before you start the app:\n {2}yarn add "/);
});

test('packages are installed before a running app sees files that import them', (t) => {
  const app = createApp(t);
  const init = runWithFakeNpm(app, ['init']);
  assert.equal(init.status, 0, init.stderr);
  assert.deepEqual(init.npm.files, ['styles.css']);
  assert.equal(init.npm.styles, '');
  const tokens = app.read(TOKENS);

  const failed = runWithFakeNpm(app, ['add', 'stats-overview'], { fails: true });
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /npm install failed/);
  assert.ok(!app.has(BLOCK) && !app.has(BARREL), 'nothing is written when npm fails');
  assert.equal(app.read(TOKENS), tokens);

  const add = runWithFakeNpm(app, ['add', 'stats-overview']);
  assert.equal(add.status, 0, add.stderr);
  assert.ok(!add.npm.files.some((file) => file.endsWith('stats-overview.ts')));
  assert.ok(app.has(BLOCK));

  // The packages are missing again, as in an update that needs a new one.
  app.remove(SKELETON);
  const update = runWithFakeNpm(app, ['update']);
  assert.equal(update.status, 0, update.stderr);
  assert.ok(!update.npm.files.some((file) => file.endsWith('hlm-skeleton.ts')));
  assert.ok(app.has(SKELETON));
});

test('warns about installed packages outside the supported range', (t) => {
  const app = createApp(t);
  const dependencies = { tailwindcss: '^3.4.0', postcss: '^8.0.0', cn: 'workspace:*', '@ng-icons/core': '^36.0.0' };
  writeFileSync(join(app.cwd, 'package.json'), JSON.stringify({ dependencies }));
  // The installed version wins over what package.json allows.
  const icons = join(app.cwd, 'node_modules/@ng-icons/core');
  mkdirSync(icons, { recursive: true });
  writeFileSync(join(icons, 'package.json'), JSON.stringify({ version: '35.1.0' }));

  assert.match(app.run('init'), /! tailwindcss 3\.4\.0 \(supported: \^4/);
  for (const output of [app.run('add', 'activity-feed'), app.run('update')]) {
    assert.match(output, /! @ng-icons\/core 35\.1\.0/);
    assert.doesNotMatch(output, /! cn /);
  }
});

/**
 * Replaces the license service and sets the Pro product to 42. "good-key" was sold for it,
 * "other-key" for another shop's product. Echoes every key it is asked about.
 */
function stubLicenseService(app) {
  const stub = join(app.cwd, 'stub-license.mjs');
  writeFileSync(
    stub,
    `import { registerHooks } from 'node:module';
    registerHooks({
      load(url, context, next) {
        const result = next(url, context);
        if (!url.endsWith('/dist/license.js')) return result;
        return { ...result, source: String(result.source).replace('LICENSE_PRODUCT_IDS = []', 'LICENSE_PRODUCT_IDS = [42]') };
      },
    });
    globalThis.fetch = async (_url, { body }) => {
      const key = new URLSearchParams(body).get('license_key');
      console.log('checked ' + key);
      return { ok: true, status: 200, json: async () => ({
        valid: key === 'good-key' || key === 'other-key',
        error: 'unknown key',
        meta: { product_id: key === 'good-key' ? 42 : 7 },
      }) };
    };`,
  );
  app.env.NODE_OPTIONS = `--import=${pathToFileURL(stub).href}`;
}

const CONFIG = '.arc-ng.json';
const CREDENTIALS = 'home/.arc-ng/credentials.json';

test('login keeps the key out of the project, and init leaves settings committable', (t) => {
  const app = createApp(t);
  stubLicenseService(app);
  app.run('init');
  assert.doesNotMatch(app.has('.gitignore') ? app.read('.gitignore') : '', /arc-ng/);

  app.run('login', 'good-key');
  assert.equal(JSON.parse(app.read(CREDENTIALS)).licenseKey, 'good-key');
  assert.ok(!app.read(CONFIG).includes('good-key'));
  if (process.platform !== 'win32') {
    assert.equal(statSync(join(app.cwd, CREDENTIALS)).mode & 0o777, 0o600);
  }
  assert.match(app.spawn('add', 'kanban-board').stdout, /checked good-key/);
});

test('a rejected key is not saved', (t) => {
  const app = createApp(t);
  stubLicenseService(app);
  assert.equal(app.spawn('login', 'bad-key').status, 1);
  assert.ok(!app.has(CREDENTIALS));
});

test('a key for another product is refused, and so is every key before Pro is on sale', (t) => {
  const app = createApp(t);
  assert.match(app.spawn('login', 'good-key').stderr, /not on sale yet/);
  stubLicenseService(app);
  assert.match(app.spawn('login', 'other-key').stderr, /another product/);
  assert.match(app.spawn('add', 'kanban-board', '--key', 'other-key').stderr, /another product/);
  assert.ok(!app.has(CREDENTIALS));
});

test('a key saved in the project by an earlier version works, stays ignored, and moves on login', (t) => {
  const app = createApp(t);
  stubLicenseService(app);
  writeFileSync(join(app.cwd, CONFIG), JSON.stringify({ uiDir: 'src/ui', licenseKey: 'old-key' }));
  app.run('init');
  assert.match(app.read('.gitignore'), /\.arc-ng\.json/);
  assert.match(app.spawn('add', 'kanban-board').stdout, /checked old-key/);

  app.run('login', 'good-key');
  assert.deepEqual(Object.keys(JSON.parse(app.read(CONFIG))), ['uiDir', 'blocksDir', 'tokensFile']);
  assert.equal(JSON.parse(app.read(CONFIG)).uiDir, 'src/ui');
  assert.match(app.spawn('add', 'kanban-board').stdout, /checked good-key/);
});

test('update brings back every deleted file the app still uses', (t) => {
  const app = createApp(t);
  app.run('init');
  app.run('add', 'count-up');
  for (const file of [COUNT_UP, TOKENS, BASE]) app.remove(file);
  const output = app.run('update');
  for (const file of [COUNT_UP, TOKENS, BASE]) {
    assert.ok(app.has(file), file);
    assert.ok(output.includes(file), file);
  }
  assert.match(app.run('update'), /Everything is up to date/);
});

test('update stops when a newer version wrote the files', (t) => {
  const app = createInstalledApp(t);
  const lock = JSON.parse(app.read(LOCK));
  app.write(LOCK, JSON.stringify({ ...lock, version: '99.0.0' }));
  const { status, stderr } = app.spawn('update');
  assert.equal(status, 1);
  assert.match(stderr, /99\.0\.0[\s\S]*npx arc-ng@latest update/);
});

test('init keeps the styles of installed menus and dialogs, and names every kept file', (t) => {
  const app = createApp(t);
  app.run('add', 'dialog');
  app.run('init');
  assert.ok(app.read(TOKENS).includes('hlm-tailwind-preset.css'));
  app.edit(BASE);
  assert.match(app.run('init'), /Kept existing src\/arc-base\.css/);
});

test('init says when the PostCSS file of the app does not run Tailwind', (t) => {
  const app = createApp(t);
  app.write('postcss.config.json', '{ "plugins": { "autoprefixer": {} } }');
  assert.match(app.run('init'), /Add "@tailwindcss\/postcss": \{\} to the plugins in postcss\.config\.json/);
  assert.ok(!app.has('.postcssrc.json'));
  app.write('postcss.config.json', '{ "plugins": { "@tailwindcss/postcss": {} } }');
  assert.doesNotMatch(app.run('init'), /postcss\.config\.json/);
});

test('an app that is older than the components is told so', (t) => {
  const app = createApp(t);
  app.write('package.json', '{ "dependencies": { "@angular/core": "^21.0.0" } }');
  for (const args of [['init'], ['add', 'badge']]) assert.match(app.run(...args), /needs Angular 22 or later, and this app has 21/);
  app.write('package.json', '{ "dependencies": { "@angular/core": "^22.0.0" } }');
  assert.doesNotMatch(app.run('add', 'card'), /needs Angular/);
});

test('add works only in a project, and errors name what is wrong', (t) => {
  const app = createApp(t);
  for (const name of ['index', 'tokens', 'ui/button']) assert.match(app.spawn('add', name).stderr, new RegExp(`"${name}" not found`));
  assert.match(app.spawn('add', 'badge', '--project', 'app').stderr, /--project works only with "arc-ng init"/);
  app.write('.arc-ng.json', '{ "uiDir": "src/ui", }');
  assert.match(app.spawn('add', 'badge').stderr, /\.arc-ng\.json is not valid JSON/);
  app.remove('.arc-ng.json');
  app.remove('package.json');
  assert.match(app.spawn('add', 'badge').stderr, /No package\.json in/);
  assert.ok(!app.has('src/app'));
});

test('a formatted barrel gets no second copy of its exports', (t) => {
  const app = createInstalledApp(t);
  const formatted = app.read(BARREL).replaceAll("'", '"');
  app.write(BARREL, formatted);
  app.run('update');
  assert.equal(app.read(BARREL), formatted);
});
