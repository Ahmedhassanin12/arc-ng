// Runs against build output: `npm run build` first.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');

test('every published package carries the MIT license', () => {
  const license = read('projects/ui/LICENSE');
  for (const dir of ['dist/ui', 'dist/blocks', 'projects/cli', 'projects/mcp']) {
    assert.equal(JSON.parse(read(`${dir}/package.json`)).license, 'MIT', dir);
    assert.equal(read(`${dir}/LICENSE`), license, dir);
  }
});

test('the repository is MIT, except for the website and Pro', () => {
  // GitHub only shows "MIT" when this file has the plain text and nothing else.
  assert.equal(read('LICENSE'), read('projects/ui/LICENSE'));
  assert.match(read('projects/docs/LICENSE'), /All rights reserved[\s\S]*not under the MIT License/);
  assert.match(read('README.md'), /not under the MIT License:[\s\S]*\(projects\/docs\/LICENSE\)[\s\S]*Pro blocks and templates/);
});

test('packages that ship Spartan code carry its copyright notice', () => {
  const notice = read('projects/ui/THIRD_PARTY_NOTICES.md');
  assert.match(notice, /Copyright \(c\) 2024 ROBIN GOETZ/);
  for (const dir of ['dist/ui', 'projects/cli', 'projects/mcp']) {
    assert.equal(read(`${dir}/THIRD_PARTY_NOTICES.md`), notice, dir);
  }
  for (const dir of ['projects/cli', 'projects/mcp']) {
    assert.ok(JSON.parse(read(`${dir}/package.json`)).files.includes('THIRD_PARTY_NOTICES.md'), dir);
  }
});

test('the CLI and MCP server check license keys in the same way', () => {
  assert.equal(read('projects/mcp/src/license.ts'), read('projects/cli/src/license.ts'));
});
