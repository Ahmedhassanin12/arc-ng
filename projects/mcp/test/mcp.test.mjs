// Runs against build output: `npm run build` first.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'arc-ng-test', version: '1.0.0' });
const call = (name, args) => client.callTool({ name, arguments: args });
const json = async (name, args) => JSON.parse((await call(name, args)).content[0].text);

// The SDK passes only a safe subset of the environment, so no license key reaches the server.
before(() =>
  client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))],
      stderr: 'ignore',
    }),
  ),
);
after(() => client.close());

test('lists all tools', async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(
    tools.map((tool) => tool.name).sort(),
    ['get_block', 'get_conventions', 'get_design_tokens', 'get_template', 'list_blocks', 'search_blocks'],
  );
});

test('returns summary by default and source on request for a free block', async () => {
  const summaryResult = await call('get_block', { name: 'stats-overview' });
  assert.ok(!summaryResult.isError);
  const summary = JSON.parse(summaryResult.content[0].text);
  assert.equal(summary.files, undefined);
  assert.equal(summary.uiFiles, undefined);
  assert.equal(summary.docs, 'https://arc-ng.pages.dev/blocks/stats-overview.md');
  assert.match(summary.npmPackages['@spartan-ng/brain'], /^\^\d/);
  assert.match(summary.sourceNote, /include: "source"/);

  const source = await json('get_block', { name: 'stats-overview', include: 'source' });
  assert.match(source.files[0].content, /class ArcStatsOverview/);
  assert.equal(source.uiFiles, undefined);

  const all = await json('get_block', { name: 'stats-overview', include: 'all' });
  assert.match(all.files[0].content, /class ArcStatsOverview/);
  assert.ok(all.uiFiles.length > 0);
});

test('refuses Pro block source without a license key', async () => {
  const result = await call('get_block', { name: 'kanban-board' });
  assert.equal(result.isError, true);
  assert.match(result.content[0].text, /not on sale yet/);
});

test('finds the right block for everyday requests', async () => {
  const names = async (query) => JSON.parse((await call('search_blocks', { query })).content[0].text).map((match) => match.name);
  for (const [query, expected] of [
    ['sign in form', 'auth-screens'],
    ['a dashboard with charts', 'area-chart-card'],
    ['charts', 'bar-chart-card'],
    ['tables', 'data-table'],
    ['a side menu for navigation', 'sidebar-nav'],
    ['onboarding', 'multi-step-form'],
    ['pricing plans', 'pricing-picker'],
  ]) {
    const found = await names(query);
    assert.ok(found.slice(0, 2).includes(expected), `"${query}" found ${found.join(', ') || 'nothing'}`);
  }
  // Filler words and parts of words are not matches.
  assert.deepEqual(await names('in the with'), []);
});

test('puts the right component or block first for the names people use', async () => {
  const wrong = [];
  for (const [query, expected] of [
    ['button', 'button'],
    ['modal', 'dialog'],
    ['confirm before deleting', 'alert-dialog'],
    ['toast', 'sonner'],
    ['snackbar', 'sonner'],
    ['tooltip', 'tooltip'],
    ['dropdown menu', 'dropdown-menu'],
    ['select', 'select'],
    ['command palette', 'command'],
    ['autocomplete', 'combobox'],
    ['combobox', 'combobox'],
    ['toggle', 'switch'],
    ['checkbox', 'checkbox'],
    ['date picker', 'date-picker'],
    ['text input', 'input'],
    ['textarea', 'textarea'],
    ['tag', 'tag-input'],
    ['pill', 'badge'],
    ['histogram', 'range-histogram'],
    ['compare', 'compare'],
    ['diff', 'diff-text'],
    ['stepper', 'stepper'],
    ['accordion', 'accordion'],
    ['breadcrumbs', 'breadcrumb'],
    ['paginator', 'pagination'],
    ['number input', 'number-input'],
    ['otp', 'input-otp'],
    ['loading placeholder', 'skeleton'],
    ['copy to clipboard', 'copy-button'],
    ['drawer', 'sheet'],
    ['radio buttons', 'radio-group'],
    ['progress bar', 'progress'],
    ['banner', 'alert'],
    ['form field', 'field'],
    ['tabs', 'tabs'],
    ['simple table', 'table'],
    ['table', 'table'],
    ['loading button', 'button'],
    ['avatar', 'avatar'],
    ['sign in form', 'auth-screens'],
    ['kpi cards', 'stats-overview'],
    ['sidebar', 'sidebar-nav'],
    // The homepage shows these three searches.
    ['sidebar menu', 'sidebar-nav'],
    ['pricing plans', 'pricing-picker'],
    ['empty state', 'empty-states'],
    ['data table', 'data-table'],
    ['table with sorting and filters', 'data-table'],
  ]) {
    const found = (await json('search_blocks', { query })).map((match) => match.name);
    if (found[0] !== expected) wrong.push(`"${query}": ${found.join(', ') || 'nothing'}`);
  }
  assert.deepEqual(wrong, []);
});

test('every free block and component can be read, and Pro ones say they are not available yet', async () => {
  const all = await json('list_blocks', {});
  const free = all.filter((item) => item.tier === 'free');
  assert.equal(free.filter((item) => item.kind === 'component').length, 47);
  assert.deepEqual(await json('list_blocks', { kind: 'component' }), all.filter((item) => item.kind === 'component'));
  for (const { name } of free) {
    const result = await call('get_block', { name });
    const text = result.content[0].text;
    const item = JSON.parse(text);
    assert.equal(item.install.command, `npx arc-ng add ${name}`);
    assert.equal(item.files, undefined, `${name} should omit files by default`);
    assert.ok(text.length < 10_000, `${name} default summary too large: ${text.length} chars`);
  }
  const components = free.filter((item) => item.kind === 'component');
  const misranked = [];
  for (const { name } of components) {
    const found = (await json('search_blocks', { query: name.replaceAll('-', ' ') })).map((match) => match.name);
    if (found[0] !== name) misranked.push(`${name}: ${found.slice(0, 3).join(', ')}`);
  }
  assert.deepEqual(misranked, []);
  for (const item of all.filter(({ tier }) => tier === 'pro')) assert.equal(item.availability, 'Not available yet', item.name);
});

test('tells how to use a component', async () => {
  const dialog = await json('get_block', { name: 'dialog' });
  assert.deepEqual(dialog.imports, ['HlmDialogImports']);
  assert.equal(dialog.docs, 'https://arc-ng.pages.dev/components/dialog.md');
  assert.ok(dialog.parts.some((part) => part.selector.includes('hlmDialogTrigger')));
  const button = await json('get_block', { name: 'button' });
  assert.deepEqual(button.parts[0].inputs.slice(0, 2).sort(), ['size', 'variant']);
  // The names that templates use, not the ones inside the class.
  const { inputs } = (await json('get_block', { name: 'checkbox' })).parts[0];
  for (const name of ['class', 'checked', 'aria-label']) assert.ok(inputs.includes(name), name);
  assert.ok(!inputs.includes('userClass'));
  assert.deepEqual((await json('get_block', { name: 'sparkline' })).imports, ['ArcSparkline']);
});

test('suggests the closest names for a name that does not exist', async () => {
  for (const [name, expected] of [['diaglog', 'dialog'], ['modal', 'dialog'], ['hlm-button', 'button'], ['DropdownMenu', 'dropdown-menu']]) {
    const result = await call('get_block', { name });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, new RegExp(`Closest: (?:[\\w-]+, )*${expected}\\b`), name);
  }
});

test('gives agents a guide for users of the library, not the rules of this repository', async () => {
  const guide = (await call('get_conventions', {})).content[0].text;
  assert.equal(guide, readFileSync(new URL('../guide.md', import.meta.url), 'utf8'));
  assert.equal((await client.readResource({ uri: 'arc-ng://conventions' })).contents[0].text, guide);
  assert.doesNotMatch(guide, /projects\/|AGENTS\.md|npm run|public-api|reference block/);
  assert.match(guide, /npx arc-ng add/);
});

test('says how to add a block, because its imports do not exist on npm', async () => {
  const { install } = JSON.parse((await call('get_block', { name: 'auth-screens' })).content[0].text);
  assert.equal(install.command, 'npx arc-ng add auth-screens');
  assert.match(install.note, /not on npm/);
});
