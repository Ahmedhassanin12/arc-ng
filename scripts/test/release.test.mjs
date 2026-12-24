import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('the website loads all its styles before the first paint', () => {
  const { projects } = JSON.parse(readFileSync(new URL('../../angular.json', import.meta.url), 'utf8'));
  // The inlined part has no dark colours, because pages are prepared in light. Dark pages then flash white.
  assert.equal(projects.docs.architect.build.configurations.production.optimization.styles.inlineCritical, false);
});

test('both published tools have the same version, and everything npm shows on their page', () => {
  const [cli, mcp] = ['cli', 'mcp'].map((name) =>
    JSON.parse(readFileSync(new URL(`../../projects/${name}/package.json`, import.meta.url), 'utf8')),
  );
  assert.equal(cli.version, mcp.version);
  for (const pkg of [cli, mcp]) {
    for (const field of ['description', 'keywords', 'homepage', 'bugs', 'repository', 'license']) assert.ok(pkg[field], `${pkg.name} needs ${field}`);
  }
});
