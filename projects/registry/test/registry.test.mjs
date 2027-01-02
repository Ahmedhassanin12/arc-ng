// Runs against build output: `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import semver from 'semver';
import { detectNpmDependencies, extractApiMembers, findMissingDependencies } from '../../../dist/registry/index.js';
import { contrast, readTokens, resolveToken } from '../../../scripts/design-tokens.mjs';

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

test('a block that imports more than it lists is found', () => {
  const entry = (name, content, uiDependencies = [], npmDependencies = []) => ({
    name, kind: 'primitive', files: [{ path: `${name}.ts`, content }], uiDependencies, npmDependencies,
  });
  const ui = [
    entry('segmented', 'export interface SegmentOption {}\nexport class ArcSegmented {}\n'),
    entry('card', "export const HlmCardImports = [];\n", ['utils']),
    entry('utils', 'export { cn, hlm as classes };\n', [], ['cn']),
  ];
  const source = [
    "import {\n  ArcSegmented,\n  type SegmentOption,\n  HlmCardImports,\n} from '@arc-ng/ui';",
    "import { classes } from '@arc-ng/ui/utils';",
    "import { cn } from 'cn';",
    "import x from 'left-pad';",
  ].join('\n');
  assert.deepEqual(findMissingDependencies([source], { ui: ['card'], npm: [] }, ui), { ui: ['segmented'], npm: ['left-pad'] });
  assert.deepEqual(findMissingDependencies([source], { ui: ['card', 'segmented'], npm: ['left-pad'] }, ui), { ui: [], npm: [] });
});

test('inputs with a function type are listed', () => {
  const [member] = extractApiMembers('/** Shows a date. */\nreadonly format = input<(date: Date) => string>(String);');
  assert.equal(member.type, '(date: Date) => string');
  assert.equal(member.defaultValue, 'String');
});

test('the public list of inputs and outputs of each Pro block is complete', (t) => {
  const pro = process.env['ARC_NG_PRO_DIR'] ? pathToFileURL(`${process.env['ARC_NG_PRO_DIR']}/`) : new URL('../arc-ng-pro/', root);
  if (!existsSync(new URL('blocks/', pro))) return void t.skip('the arc-ng-pro folder is missing');
  // Compares names only, so nothing else of a Pro block can appear in the output.
  const key = (members) => members.map((m) => `${m.kind} ${m.name}${m.required ? ' (required)' : ''}`).sort();
  for (const { name, api } of JSON.parse(read('projects/registry/src/public-pro-metadata.json')).blocks) {
    const source = readFileSync(new URL(`blocks/${name}/${name}.ts`, pro), 'utf8');
    assert.deepEqual(key(api), key(extractApiMembers(source.slice(source.indexOf(`selector: 'arc-${name}'`)))), name);
  }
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

/** Every text or edge colour, the surfaces it may sit on, and the ratio it needs. */
const SURFACES = ['background', 'card', 'popover', 'muted'];
const CONTRAST = [
  ...['foreground', 'muted-foreground', 'success', 'warning', 'danger'].map((fg) => [fg, SURFACES, 4.5]),
  ['primary', SURFACES, 4.5],
  ['accent-foreground', ['accent'], 4.5],
  ['muted-foreground', ['accent'], 4.5],
  ['primary-foreground', ['primary', 'primary-hover'], 4.5],
  ['destructive-foreground', ['destructive'], 4.5],
  ...['success', 'warning', 'danger'].map((status) => [status, [`${status}-soft`], 4.5]),
  ...['success', 'warning', 'danger'].map((status) => ['foreground', [`${status}-soft`], 4.5]),
  ['ai-foreground', ['ai'], 4.5],
  ['ai-text', [...SURFACES, 'ai-soft'], 4.5],
  ['foreground', ['ai-soft'], 4.5],
  ['ai', ['background', 'card'], 3],
  ['input', SURFACES, 3],
  ['ring', SURFACES, 3],
  ...['1', '2', '3', '4', '5', '6', 'past'].map((n) => [`chart-${n}`, ['card'], 3]),
];

test('every text, control edge and chart colour meets its contrast target in both themes', () => {
  const { light, dark } = readTokens(read('projects/ui/src/styles/tokens.css'));
  const failures = [];
  for (const [theme, tokens] of Object.entries({ light, dark })) {
    for (const [fg, surfaces, min] of CONTRAST) {
      for (const bg of surfaces) {
        const ratio = contrast(resolveToken(tokens, fg), resolveToken(tokens, bg));
        if (ratio < min) failures.push(`${theme} ${fg} on ${bg}: ${ratio.toFixed(2)}, needs ${min}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('people can see what is under the pointer and what is selected', () => {
  const { light, dark } = readTokens(read('projects/ui/src/styles/tokens.css'));
  const failures = [];
  const expect = (what, ratio, min) => ratio < min && failures.push(`${what}: ${ratio.toFixed(2)}, needs ${min}`);
  for (const [theme, tokens] of Object.entries({ light, dark })) {
    const color = (name) => resolveToken(tokens, name);
    for (const surface of SURFACES) {
      const hovered = [color('hover'), color(surface)];
      expect(`${theme} hover on ${surface}`, contrast(hovered, color(surface)), 1.12);
      for (const text of ['foreground', 'muted-foreground', 'danger']) expect(`${theme} ${text} on hovered ${surface}`, contrast(color(text), hovered), 4.5);
      if (surface !== 'muted') expect(`${theme} selected on ${surface}`, contrast(color('accent'), color(surface)), 1.25);
    }
  }
  assert.deepEqual(failures, []);
});

test('a label for loading sits on an element that screen readers announce', () => {
  const silent = shipped('projects/blocks/src/lib').flatMap((file) =>
    [...read(file).matchAll(/<div\b(?:"[^"]*"|[^">])*aria-busy(?:"[^"]*"|[^">])*>/g)].filter(([tag]) => /aria-label/.test(tag) && !/role[\]="]/.test(tag)).map(([tag]) => `${file}: ${tag}`),
  );
  assert.deepEqual(silent, []);
});

test('shipped files use the hover colour, and every button answers when it is pressed', () => {
  const faint = [...shipped('projects/ui/src/lib'), ...shipped('projects/blocks/src/lib')].filter((file) => /hover:bg-muted/.test(read(file)));
  assert.deepEqual(faint, []);
  const variants = read('projects/ui/src/lib/helm/button/src/lib/hlm-button.ts').split('variant: {')[1].split('size: {')[0];
  const names = [...variants.matchAll(/^ {8}(\w+):\s*'([^']+)'/gm)];
  assert.equal(names.length, 6);
  for (const [, name, classes] of names) assert.match(classes, /(?:^| )active:/, name);
});

test('the tokens file defines names only, so it cannot restyle an app', () => {
  const css = read('projects/ui/src/styles/tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!css.includes('!important'));
  assert.ok(!css.includes('@layer base'));
  const selectors = [...css.matchAll(/(?:^|[{};])\s*([^{};@]+?)\s*\{/g)].map((match) => match[1].replace(/\s+/g, ' '));
  // `&` is the element that has the utility, so it cannot reach anything else.
  const reaching = selectors.filter((selector) => !/^&:[\w-]+(\(\[disabled\]\))?$/.test(selector));
  assert.deepEqual([...new Set(reaching)].sort(), ['.dark', '.light', ':root', ':root, .light', 'from', 'to'].sort());
});

/** Files that end up in someone's app. */
const shipped = (dir) =>
  readdirSync(new URL(`${dir}/`, root), { recursive: true })
    .map((file) => `${dir}/${String(file).replaceAll('\\', '/')}`)
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'));

test('components and blocks name their border colour, icon size and pointer themselves', () => {
  const LINE = /(?<![\w-])(?:border(?:-[xytrblse])?|divide-[xy])(?=[\s"'`])/;
  const COLOUR = /(?<![\w-])(?:border|divide)(?:-[xytrblse])?-(?:border|input|outline|primary|foreground|background|transparent|current|success|warning|danger|destructive|ring|muted|\()/;
  const problems = [];
  for (const file of [...shipped('projects/ui/src/lib'), ...shipped('projects/blocks/src/lib')]) {
    const source = read(file);
    for (const [, classes] of source.matchAll(/(?<![\w-])class="([^"]*)"/g)) {
      if (LINE.test(`${classes} `) && !COLOUR.test(classes)) problems.push(`${file}: no border colour in "${classes}"`);
    }
    for (const [tag] of source.matchAll(/<ng-icon\b(?:"[^"]*"|[^">])*>/g)) {
      if (/[\s"](?:size-\d|text-(?:muted|success|warning|danger|primary|foreground))/.test(tag)) problems.push(`${file}: use icon-* on ${tag}`);
    }
    for (const [tag] of source.matchAll(/<button\b(?:"[^"]*"|[^">])*>/g)) {
      // These directives, and calendar days and tab arrows, bring the button styles with them.
      const styledElsewhere =
        /\shlm(?:Btn|TabsTrigger|DropdownMenu(?:Item|Checkbox|Radio)|InputGroupButton)\b|\[class\]="_(?:btn|paginationButton|computed)Class/.test(tag);
      if (!styledElsewhere && !tag.includes('cursor-')) problems.push(`${file}: no cursor on ${tag}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the registry has no Windows line endings, which would differ from the build on Linux', () => {
  const files = readdirSync(new URL('registry/public/', root), { recursive: true }).map(String).filter((file) => file.endsWith('.json'));
  assert.deepEqual(files.filter((file) => read(`registry/public/${file.replaceAll('\\', '/')}`).includes('\\r\\n')), []);
});

test('texts name the number of components and free blocks there are', () => {
  const names = Object.keys(JSON.parse(read('projects/docs/content/components.json')));
  const { blocks } = JSON.parse(read('registry/public/index.json'));
  for (const file of ['README.md', 'projects/cli/README.md', 'projects/mcp/README.md', 'projects/docs/content/pages/ai.md']) {
    const text = read(file);
    assert.equal(Number(/(\d+) (?:free UI )?components/.exec(text)?.[1]), names.length, file);
    const free = /(\d+) free blocks/.exec(text);
    if (free) assert.equal(Number(free[1]), blocks.filter((block) => block.tier === 'free').length, file);
  }
  const page = read('README.md');
  assert.deepEqual(names.filter((name) => !page.includes(`/components/${name}/)`)), []);
  const list = read('projects/cli/README.md');
  assert.deepEqual(names.filter((name) => !list.includes(`\`${name}\``)), []);
});
