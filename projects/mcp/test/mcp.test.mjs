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
  assert.match(result.content[0].text, /ARC_NG_LICENSE_KEY/);
});
