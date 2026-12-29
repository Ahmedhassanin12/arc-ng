import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { collectFingerprints, collectProText, findCopies, findLeakedText, findLeaks } from '../check-pro-leaks.mjs';

const dir = mkdtempSync(join(tmpdir(), 'arc-ng-leaks-'));
after(() => rmSync(dir, { recursive: true, force: true }));

mkdirSync(join(dir, 'blocks', 'gauge'), { recursive: true });
writeFileSync(
  join(dir, 'blocks', 'gauge', 'gauge.ts'),
  `export class ArcGauge {
  readonly publicLabel = input('');
  protected readonly needleAngle = computed(() => 1);
  private sweepTowards(target: number): void {}
}
`,
);
const fingerprints = collectFingerprints(dir, 'known elsewhere: publicLabel');

test('fingerprints are member names that public source does not use', () => {
  assert.deepEqual(fingerprints.get('gauge'), ['needleAngle', 'sweepTowards']);
});

test('reports Pro members and source maps, and accepts clean files', () => {
  const write = (name, text) => {
    writeFileSync(join(dir, name), text);
    return join(dir, name);
  };
  const clean = write('clean.js', 'class A{publicLabel=1}');
  const leaky = write('leaky.js', 'class A{needleAngle=1}');
  const map = write('main.js.map', '{}');
  assert.deepEqual(findLeaks([clean], fingerprints), []);
  assert.equal(findLeaks([clean, leaky, map], fingerprints).length, 2);
});

test('finds a copied template and block when every name is different', () => {
  const template = (name) => `/** The back office of a small bakery with two ovens. */
export class ${name} {
  // Shows the bread that is ready first, then the rest.
  template = '<main class="grid min-w-0 flex-1 gap-3 p-7">Nobody has ordered any bread today.</main>';
}
`;
  mkdirSync(join(dir, 'templates', 'bakery'), { recursive: true });
  writeFileSync(join(dir, 'templates', 'bakery', 'bakery.ts'), template('ArcBakery'));
  const write = (name, text) => {
    writeFileSync(join(dir, name), text);
    return join(dir, name);
  };
  const proText = collectProText(dir).filter((pro) => pro.phrases.length > 0);
  const copy = write('copy.ts', template('Shop'));
  const packed = write('packed.json', JSON.stringify({ content: template('Shop') }));
  const own = write('own.ts', '/** The back office of a small bakery with two ovens. */ export class Own {}');

  assert.deepEqual(proText.map((pro) => pro.file), ['bakery.ts']);
  assert.deepEqual(findCopies([own], proText), []);
  assert.equal(findCopies([copy, packed], proText).length, 2);
  assert.equal(findLeakedText([copy, packed, own], proText, '').length, 2);
  assert.deepEqual(findLeakedText([packed], proText, template('Shop')), [], 'text that is public already is not a secret');
  assert.deepEqual(findLeakedText([packed], proText, '', () => true), [], 'live previews may show a template');
});

/** Runs the check as a script, in a computer without the private folder. */
const runWithoutPro = (args, env = {}) => {
  const { npm_command: _, ...rest } = process.env;
  const script = fileURLToPath(new URL('../check-pro-leaks.mjs', import.meta.url));
  return spawnSync(process.execPath, [script, ...args], { env: { ...rest, ARC_NG_PRO_DIR: 'none', ...env }, encoding: 'utf8' });
};

test('a build may skip the check, but an upload or publish may not', () => {
  assert.equal(runWithoutPro([]).status, 0);
  assert.equal(runWithoutPro([], { npm_command: 'pack' }).status, 0);
  for (const refused of [runWithoutPro(['--required']), runWithoutPro([], { npm_command: 'publish' })]) {
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /arc-ng-pro folder is missing/);
  }
});

test('the check comes before the upload, and after the packages are filled', () => {
  const pkg = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
  const scripts = (path) => pkg(path).scripts;
  assert.match(scripts('package.json')['site:upload'], /^node scripts\/check-pro-leaks\.mjs --required && /);
  for (const name of ['cli', 'mcp']) {
    assert.match(scripts(`projects/${name}/package.json`).prepack, /stage-tool-assets\.mjs && node \S+check-pro-leaks\.mjs$/);
    assert.match(scripts(`projects/${name}/package.json`).prepublishOnly, /check-pro-leaks\.mjs --required$/);
  }
  assert.equal(pkg('projects/ui/package.json').private, true);
});
