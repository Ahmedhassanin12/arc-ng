// Runs against build output: `npm run build` first.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../dist/index.js', import.meta.url));
const CARD = 'src/app/ui/helm/card/src/lib/hlm-card.ts';
const BLOCK = 'src/app/blocks/stats-overview/stats-overview.ts';
const BARREL = 'src/app/ui/index.ts';
const TOKENS = 'src/arc-tokens.css';
const EDIT = '\n// my edit\n';

function createApp(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'arc-ng-cli-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'src'));
  writeFileSync(join(cwd, 'angular.json'), '{}');
  writeFileSync(join(cwd, 'package.json'), '{}');
  const run = (...args) => {
    const result = spawnSync(process.execPath, [cli, ...args, '--skip-install'], { cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  return { run, read: (f) => readFileSync(join(cwd, f), 'utf8'), edit: (f) => appendFileSync(join(cwd, f), EDIT) };
}

test('init and add keep edited files and report them', (t) => {
  const app = createApp(t);
  app.run('init');
  app.run('add', 'stats-overview');
  for (const file of [CARD, BLOCK, BARREL, TOKENS]) app.edit(file);

  app.run('init');
  const output = app.run('add', 'stats-overview');
  app.run('add', 'activity-feed');

  for (const file of [CARD, BLOCK, BARREL, TOKENS]) assert.ok(app.read(file).includes(EDIT), file);
  assert.ok(output.includes(`! ${CARD}`));
  assert.ok(output.includes(`! ${BLOCK}`));
  assert.ok(app.read(BARREL).includes("'./helm/button/src/index'"));
});

test('add --overwrite replaces edited files, wherever the flag is placed', (t) => {
  const app = createApp(t);
  app.run('init');
  app.run('add', 'stats-overview');
  app.edit(CARD);
  app.run('add', '--overwrite', 'stats-overview');
  assert.ok(!app.read(CARD).includes(EDIT));
});
