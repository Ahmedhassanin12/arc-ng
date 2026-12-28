#!/usr/bin/env node
/**
 * Fails when code or text from the private Pro repository reaches this one or anything we publish.
 *
 * - Names: class member names survive minification, so the names that exist only in Pro blocks
 *   act as fingerprints of published code.
 * - Text: comments, labels and class lists stay the same when someone renames everything, so
 *   they give away a copied block or template, also in the source of this repository.
 *
 * Both are read from the Pro source on every run, so new blocks are covered automatically.
 * Public-only builds have nothing to check. A copy of a small part, with other names, is not found.
 *
 * `npm run site:upload` and `npm publish` run it too. They stop when the private folder is
 * missing, because then nobody can tell if the files are clean.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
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
const isPublished = (path) => PUBLISHED.some((dir) => path.replaceAll('\\', '/').startsWith(`${dir}/`));
const TEXT_FILE = /\.(m?js|ts|css|html|json|md|txt)$/;
const MEMBER = /^ {2}(?:(?:private|protected|public|readonly|static|async|get|set) )*([A-Za-z_]\w{7,})\s*(?:[=(:<]|$)/gm;
/** Names of helper functions of at least eight characters. */
const FUNCTION = /^(?:export )?function (\w{8,})/gm;

const identifiers = (text) => new Set(text.match(/[A-Za-z_]\w{7,}/g) ?? []);

/**
 * Runs of at least four words, without quotes, so they are the same in source, JSON and compiled code.
 * Runs with a camelCase name are left out, because they change when someone renames things.
 */
export function phrases(text) {
  const runs = text.replaceAll(/\\[nrt]/g, '\n').match(/[A-Za-z][\w ,.:;()/[\]-]{19,}/g) ?? [];
  return new Set(runs.map((run) => run.trim().replaceAll(/\s+/g, ' ')).filter((run) => run.split(' ').length >= 4 && !/[a-z][A-Z]/.test(run)));
}

/** How many Pro-only phrases one published file may have, for text that is the same by chance. */
const MAX_SHARED_PHRASES = 2;
/** A public file with this share of the text of a Pro file is a copy. Files that describe a block, or do a similar job, reach 0.5. */
const COPY_SHARE = 0.7;

/** The text of each Pro block and template file: `{ file, isTemplate, phrases }`. */
export function collectProText(proDir) {
  return ['blocks', 'templates'].flatMap((kind) =>
    findFilesRecursive(join(proDir, kind))
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'))
      .map((file) => ({ file: basename(file), isTemplate: kind === 'templates', phrases: [...phrases(readFileSync(file, 'utf8'))] })),
  );
}

/** Returns one message per public source file that is a copy of a Pro file, also with other names. */
export function findCopies(publicFiles, proText) {
  return publicFiles.flatMap((file) => {
    const found = phrases(readFileSync(file, 'utf8'));
    return proText
      .map((pro) => ({ ...pro, share: pro.phrases.filter((phrase) => found.has(phrase)).length / pro.phrases.length }))
      .filter(({ share }) => share >= COPY_SHARE)
      .map((pro) => `${file} has ${Math.round(pro.share * 100)}% of the text of the Pro file ${pro.file}`);
  });
}

/** Returns one message per published file with text that is only in Pro. `showsTemplates` allows the live previews. */
export function findLeakedText(files, proText, publicText, showsTemplates = () => false) {
  const known = phrases(publicText);
  const secret = proText.map((pro) => ({ ...pro, phrases: pro.phrases.filter((phrase) => !known.has(phrase)) }));
  return files
    .filter((file) => TEXT_FILE.test(file))
    .flatMap((file) => {
      const found = phrases(readFileSync(file, 'utf8'));
      return secret
        .filter((pro) => !(pro.isTemplate && showsTemplates(file)))
        .map((pro) => ({ ...pro, hits: pro.phrases.filter((phrase) => found.has(phrase)) }))
        .filter(({ hits }) => hits.length > MAX_SHARED_PHRASES)
        .map(({ file: name, hits }) => `text of ${name} in ${file}: ${hits.slice(0, 3).map((hit) => `"${hit}"`).join(', ')}`);
    });
}

/** Files of this repository that Git tracks or would add. */
function listSourceFiles(root) {
  return execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 })
    .split('\0')
    .filter((file) => TEXT_FILE.test(file))
    .map((file) => join(root, file))
    .filter(existsSync);
}

/** The compiled previews of the templates, which visitors may see. Their TypeScript source may not be published. */
const isLivePreview = (root) => (file) => /^dist\/(pro-previews\/.*|docs\/.*\.(js|html))$/.test(relative(root, file).replaceAll('\\', '/'));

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

  const sourceFiles = listSourceFiles(root);
  const proText = collectProText(proDir);
  // `registry/public` is tracked and published. A leak in it must not count as public text.
  const publicText = sourceFiles.filter((file) => !isPublished(relative(root, file))).map((file) => readFileSync(file, 'utf8')).join('\n');
  const published = PUBLISHED.flatMap((dir) => findFilesRecursive(join(root, dir)));
  const leaks = [
    ...findCopies(sourceFiles, proText),
    ...findLeaks(published, fingerprints),
    ...findLeakedText(published, proText, publicText, isLivePreview(root)),
  ];
  if (leaks.length) {
    throw new Error(`Pro code would be published:\n${leaks.map((leak) => `- ${leak}`).join('\n')}`);
  }
  const count = [...fingerprints.values()].reduce((sum, members) => sum + members.length, 0);
  console.log(`Pro leak check: ${count} fingerprints from ${fingerprints.size} blocks, none in ${published.length} published files. No copied text in ${sourceFiles.length} source files.`);
}

// The real path, so the check also runs from a linked folder.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
