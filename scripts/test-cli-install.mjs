#!/usr/bin/env node
/**
 * End-to-end check of what a user gets: packs the CLI, creates a new Angular app,
 * adds every free block and component with real npm installs, copies in every usage
 * example of them from the website, then builds the app.
 *
 * Run `npm run build` first, then `npm run test:install`. Pass `--keep` to keep the app.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Run this through npm: npm run test:install');

function run(cwd, script, ...args) {
  console.log(`\n> ${args.join(' ')}`);
  const { status } = spawnSync(process.execPath, [script, ...args], { cwd, stdio: 'inherit' });
  if (status !== 0) throw new Error(`Failed (exit ${status}): ${args.join(' ')}`);
}

const temp = mkdtempSync(join(tmpdir(), 'arc-ng-install-'));
const app = join(temp, 'demo');
try {
  run(join(root, 'projects', 'cli'), npmCli, 'pack', '--ignore-scripts', '--pack-destination', temp);
  const tarball = readdirSync(temp).find((file) => file.endsWith('.tgz'));

  // Fetched with npm because `ng new` refuses to run from a CLI installed inside a workspace.
  const cliPackage = join(root, 'node_modules', '@angular', 'cli', 'package.json');
  const { version } = JSON.parse(readFileSync(cliPackage, 'utf8'));
  run(
    temp,
    npmCli,
    ...['exec', '--yes', `--package=@angular/cli@${version}`, '--', 'ng', 'new', 'demo'],
    ...['--defaults', '--style=css', '--ssr=false', '--skip-git', '--skip-install', '--skip-tests'],
  );
  run(app, npmCli, 'install', '--no-audit', '--no-fund', join(temp, tarball));
  run(app, npmCli, 'exec', '--', 'arc-ng', 'init');

  const { blocks, ui } = JSON.parse(readFileSync(join(root, 'registry', 'public', 'index.json'), 'utf8'));
  const free = blocks.filter((block) => block.tier === 'free').map((block) => block.name);
  const components = ui.map((entry) => entry.name).filter((name) => name !== 'utils');
  for (const name of [...free, ...components]) run(app, npmCli, 'exec', '--', 'arc-ng', 'add', name);

  // The docs say to import from `src/app/ui` instead of `@arc-ng/ui`. The build type-checks each example.
  const demos = join(root, 'projects', 'docs', 'src', 'app', 'demos', 'ui');
  for (const file of readdirSync(demos, { recursive: true }).filter((name) => name.endsWith('.ts'))) {
    const target = join(app, 'src', 'app', 'usage', file);
    const ui = '../'.repeat(file.split(sep).length) + 'ui';
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, readFileSync(join(demos, file), 'utf8').replaceAll("'@arc-ng/ui'", `'${ui}'`));
  }
  // Logos in the examples of the model picker. Their page says to install it.
  run(app, npmCli, 'install', '--no-audit', '--no-fund', '@ng-icons/simple-icons');
  // Block examples come from the Markdown pages, which already import blocks from where they are installed.
  for (const name of free) {
    const page = readFileSync(join(root, 'projects', 'docs', '.generated-public', 'blocks', `${name}.md`), 'utf8');
    const examples = [...page.matchAll(/^```ts\r?\n([\s\S]*?)^```/gm)].map((match) => match[1]);
    if (!examples.length) throw new Error(`No examples in the Markdown page of ${name}`);
    examples.forEach((code, i) =>
      writeFileSync(join(app, 'src', 'app', `example-${name}-${i}.ts`), code.replaceAll("'@arc-ng/ui'", "'./ui'")),
    );
  }

  const { npmVersions } = JSON.parse(readFileSync(join(root, 'registry', 'public', 'index.json'), 'utf8'));
  const { dependencies } = JSON.parse(readFileSync(join(app, 'package.json'), 'utf8'));
  for (const name of ['@spartan-ng/brain', 'cn', '@ng-icons/core']) {
    if (!/^[\^~]/.test(dependencies[name] ?? '')) {
      throw new Error(`${name} was saved as "${dependencies[name]}", expected a range like ${npmVersions[name]}`);
    }
  }

  // A fresh install must be recognised as current.
  run(app, npmCli, 'exec', '--', 'arc-ng', 'update');

  run(app, npmCli, 'run', 'build');

  const out = join(app, 'dist', 'demo', 'browser');
  const css = readdirSync(out)
    .filter((file) => file.endsWith('.css'))
    .map((file) => readFileSync(join(out, file), 'utf8'))
    .join('');
  for (const selector of ['.bg-card', '.text-figure', '.text-success']) {
    if (!css.includes(selector)) throw new Error(`Built CSS is missing ${selector}`);
  }
  console.log(`\nInstalled and built ${free.length} free blocks and ${components.length} components`);
} finally {
  if (process.argv.includes('--keep')) console.log(`Kept ${app}`);
  else rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
