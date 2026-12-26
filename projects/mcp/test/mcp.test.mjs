// Runs against build output: `npm run build` first.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'arc-ng-test', version: '1.0.0' });
const call = (name, args) => client.callTool({ name, arguments: args });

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

test('returns source for a free block', async () => {
  const result = await call('get_block', { name: 'stats-overview' });
  assert.ok(!result.isError);
  const block = JSON.parse(result.content[0].text);
  assert.match(block.files[0].content, /class ArcStatsOverview/);
  assert.match(block.npmPackages['@spartan-ng/brain'], /^\^\d/);
});

test('refuses Pro block source without a license key', async () => {
  const result = await call('get_block', { name: 'data-table' });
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

test('says how to add a block, because its imports do not exist on npm', async () => {
  const { install } = JSON.parse((await call('get_block', { name: 'auth-screens' })).content[0].text);
  assert.equal(install.command, 'npx arc-ng add auth-screens');
  assert.match(install.note, /not on npm/);
});
