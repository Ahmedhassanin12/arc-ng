#!/usr/bin/env node
/**
 * Stages the Free public registry (`registry/public/`) and `AGENTS.md` into
 * `projects/cli` and `projects/mcp` so both packages work standalone when
 * installed from npm tarballs outside the monorepo.
 *
 * Strictly validates that ZERO private registry or Pro source files are staged.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function walkFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function assertCleanPublicStage(dir) {
  if (!existsSync(join(dir, 'index.json')) || !existsSync(join(dir, 'tokens.json'))) {
    throw new Error(`Staged public registry at "${dir}" is missing index.json or tokens.json.`);
  }
  if (existsSync(join(dir, 'templates.json'))) {
    throw new Error(`Security error: templates.json must never be staged in "${dir}".`);
  }
  for (const file of walkFiles(dir)) {
    if (!file.endsWith('.json')) continue;
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    if (parsed && typeof parsed === 'object' && parsed.tier === 'pro') {
      if ('files' in parsed || 'source' in parsed || 'code' in parsed) {
        throw new Error(`Security error: Pro source JSON found in staged public registry: ${file}`);
      }
    }
  }
}

function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const publicRegistry = join(root, 'registry', 'public');
  const agentsMd = join(root, 'AGENTS.md');

  if (!existsSync(join(publicRegistry, 'index.json')) || !existsSync(join(publicRegistry, 'tokens.json'))) {
    throw new Error(
      `Public registry not found at "${publicRegistry}". Run "npm run build:registry" first.`,
    );
  }
  if (!existsSync(agentsMd)) {
    throw new Error(`AGENTS.md not found at "${agentsMd}".`);
  }

  const cliRegistryDest = join(root, 'projects', 'cli', 'registry-public');
  const mcpRegistryDest = join(root, 'projects', 'mcp', 'registry-public');
  const mcpAssetsDir = join(root, 'projects', 'mcp', 'assets');

  rmSync(cliRegistryDest, { recursive: true, force: true });
  rmSync(mcpRegistryDest, { recursive: true, force: true });
  rmSync(mcpAssetsDir, { recursive: true, force: true });

  cpSync(publicRegistry, cliRegistryDest, { recursive: true });
  cpSync(publicRegistry, mcpRegistryDest, { recursive: true });
  mkdirSync(mcpAssetsDir, { recursive: true });
  cpSync(agentsMd, join(mcpAssetsDir, 'AGENTS.md'));

  assertCleanPublicStage(cliRegistryDest);
  assertCleanPublicStage(mcpRegistryDest);

  const stagedCount = walkFiles(cliRegistryDest).length;
  console.log(
    `Staged ${stagedCount} public registry files into projects/cli and projects/mcp (+ AGENTS.md in projects/mcp/assets).`,
  );
}

main();
