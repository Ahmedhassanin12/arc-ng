#!/usr/bin/env node
/**
 * Fails when code from a private Pro block reaches anything we publish.
 *
 * Class member names survive minification, so the names that exist only in Pro
 * blocks act as fingerprints. They are read from the Pro source on every run, so
 * new blocks are covered automatically. Public-only builds have nothing to check.
 *
 * `npm run site:upload` and `npm publish` run it too. They stop when the private folder is
 * missing, because then nobody can tell if the files are clean.
 */
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findFilesRecursive, resolveProDir } from './lib/pro-source.mjs';

const PUBLISHED = [
  'dist/docs',
  'dist/pro-previews',
  'registry/public',
  'projects/cli/dist',
  'projects/cli/registry-public',
  'projects/mcp/dist',
  'projects/mcp/registry-public',
];
const TEXT_FILE = /\.(m?js|ts|css|html|json|md|txt)$/;
const MEMBER = /^ {2}(?:(?:private|protected|public|readonly|static|async|get|set) )*([A-Za-z_]\w{7,})\s*(?:[=(:<]|$)/gm;
/** Names of helper functions of at least eight characters. */
const FUNCTION = /^(?:export )?function (\w{8,})/gm;

const identifiers = (text) => new Set(text.match(/[A-Za-z_]\w{7,}/g) ?? []);

/** Member names of each Pro block that appear nowhere in public source, Spartan or Pro templates. */
export function collectFingerprints(proDir, publicText) {
  const known = identifiers(publicText);
  return new Map(
    readdirSync(join(proDir, 'blocks'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map(({ name }) => {
        const folder = join(proDir, 'blocks', name);
        const source = readdirSync(folder)
          .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'))
          .map((file) => readFileSync(join(folder, file), 'utf8').replaceAll('\r\n', '\n'))
          .join('\n');
        const members = new Set([MEMBER, FUNCTION].flatMap((pattern) => [...source.matchAll(pattern)].map((match) => match[1])));
        return [name, [...members].filter((member) => !known.has(member))];
      }),
  );
}

/** Returns one message per leaked fingerprint or source map. */
export function findLeaks(files, fingerprints) {
  const leaks = [];
  for (const file of files) {
    if (file.endsWith('.map')) leaks.push(`source map published: ${file}`);
    if (!TEXT_FILE.test(file)) continue;
    const found = identifiers(readFileSync(file, 'utf8'));
    for (const [block, members] of fingerprints) {
      const hits = members.filter((member) => found.has(member));
      if (hits.length) leaks.push(`${block} code in ${file}: ${hits.join(', ')}`);
    }
  }
  return leaks;
}

/** True right before files leave this computer. npm sets `npm_command` for the scripts it runs. */
export const mustCheck = (args, env) => args.includes('--required') || env.npm_command === 'publish';

function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const proDir = resolveProDir(root);
  if (!proDir) {
    if (mustCheck(process.argv.slice(2), process.env)) {
      throw new Error(
        'Pro leak check: the arc-ng-pro folder is missing, so nothing was checked. Publish from a computer that has it beside this one.',
      );
    }
    console.log('Pro leak check: skipped, public-only build.');
    return;
  }

  const publicFiles = ['ui', 'blocks', 'docs', 'registry']
    .flatMap((project) => findFilesRecursive(join(root, 'projects', project, 'src')))
    .concat(findFilesRecursive(join(root, 'scripts')), findFilesRecursive(join(proDir, 'templates')))
    .filter((file) => /\.(ts|mjs|json)$/.test(file));
  // Spartan's library is compiled into the site too, and shares a few common names such as `onPointerMove`.
  const spartan = findFilesRecursive(join(root, 'node_modules', '@spartan-ng', 'brain', 'fesm2022')).filter((file) =>
    file.endsWith('.mjs'),
  );
  const fingerprints = collectFingerprints(
    proDir,
    [...publicFiles, ...spartan].map((file) => readFileSync(file, 'utf8')).join('\n'),
  );
  for (const [block, members] of fingerprints) {
    if (members.length < 3) throw new Error(`Pro leak check: too few fingerprints for ${block}.`);
  }

  const published = PUBLISHED.flatMap((dir) => findFilesRecursive(join(root, dir)));
  const leaks = findLeaks(published, fingerprints);
  if (leaks.length) {
    throw new Error(`Pro code would be published:\n${leaks.map((leak) => `- ${leak}`).join('\n')}`);
  }
  const count = [...fingerprints.values()].reduce((sum, members) => sum + members.length, 0);
  console.log(`Pro leak check: ${count} fingerprints from ${fingerprints.size} blocks, none in ${published.length} published files.`);
}

// The real path, so the check also runs from a linked folder.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
