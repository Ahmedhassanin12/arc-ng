import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('every published package carries the MIT license', () => {
  const read = (path) => readFileSync(new URL(`../../projects/${path}`, import.meta.url), 'utf8');
  for (const name of ['ui', 'blocks', 'cli', 'mcp']) {
    assert.equal(JSON.parse(read(`${name}/package.json`)).license, 'MIT', name);
    assert.equal(read(`${name}/LICENSE`), read('ui/LICENSE'), name);
  }
});
