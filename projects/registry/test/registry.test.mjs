// Runs against build output: `npm run build` first.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import semver from 'semver';
import { detectNpmDependencies } from '../../../dist/registry/index.js';

const root = new URL('../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

test('npm dependency detection ignores imports inside comments', () => {
  const source = [
    "import { type A, cn } from 'cn';",
    'import {',
    '  Overlay,',
    "} from '@angular/cdk/overlay';",
    '/**',
    ' * @example',
    " * import { provideSpartanHlm } from '@spartan-ng/helm/utils';",
    ' */',
    "// import x from 'commented-out';",
    "export * from './local';",
  ].join('\n');
  assert.deepEqual(detectNpmDependencies([source]), ['@angular/cdk', 'cn']);
});

test('every npm dependency in the public registry has a range this repo itself satisfies', () => {
  const { npmVersions, blocks } = JSON.parse(read('registry/public/index.json'));
  const ui = readdirSync(new URL('registry/public/ui/', root)).map((file) => JSON.parse(read(`registry/public/ui/${file}`)));
  const used = [...blocks.flatMap((b) => b.dependencies.npm), ...ui.flatMap((u) => u.npmDependencies)];
  for (const name of [...used, 'tailwindcss', '@tailwindcss/postcss', 'postcss']) {
    assert.ok(npmVersions[name], `no range for ${name}`);
    const { version } = JSON.parse(read(`node_modules/${name}/package.json`));
    assert.ok(semver.satisfies(version, npmVersions[name]), `${name} ${version} is outside ${npmVersions[name]}`);
  }
});

/** WCAG relative luminance of an `oklch(L C H)` color. */
function luminance([l, c, h]) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const [r, g, bl] = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ].map((x) => Math.min(1, Math.max(0, x)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

test('status text meets WCAG AA (4.5:1) on its soft background in both themes', () => {
  const css = read('projects/ui/src/styles/tokens.css');
  const themes = { light: css.match(/:root \{([\s\S]*?)\n\}/)[1], dark: css.match(/\n\.dark \{([\s\S]*?)\n\}/)[1] };
  for (const [theme, block] of Object.entries(themes)) {
    const token = (name) =>
      block.match(new RegExp(`--${name}: oklch\\(([\\d. ]+)\\)`))[1].split(' ').map(Number);
    for (const status of ['success', 'warning', 'danger']) {
      const [x, y] = [luminance(token(status)), luminance(token(`${status}-soft`))];
      const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      assert.ok(ratio >= 4.5, `${theme} ${status}: ${ratio.toFixed(2)}`);
    }
  }
});
