#!/usr/bin/env node
/**
 * Release helper for Arc-NG packages, registry, and CHANGELOG.md.
 *
 * Usage:
 *   node scripts/release.mjs --dry-run
 *   node scripts/release.mjs --version 0.2.0 --dry-run
 *   node scripts/release.mjs --version 0.2.0
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PACKAGE_FILES = [
  'package.json',
  'projects/ui/package.json',
  'projects/blocks/package.json',
  'projects/registry/package.json',
  'projects/cli/package.json',
  'projects/mcp/package.json',
];

function parseArgs(argv) {
  const args = { version: null, dryRun: false, skipBuild: false };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === '--version' && argv[i + 1] && !argv[i + 1].startsWith('--')) args.version = argv[++i];
    else if (flag === '--dry-run') args.dryRun = true;
    else if (flag === '--skip-build') args.skipBuild = true;
    else {
      // A mistyped option must not look like a finished release.
      console.error(`Cannot use "${flag}". Options: --version X.Y.Z, --dry-run, --skip-build.`);
      process.exit(1);
    }
  }
  return args;
}

function isValidSemver(v) {
  return /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(v);
}

function updatePackageVersion(relPath, nextVersion, dryRun) {
  const full = resolve(relPath);
  if (!existsSync(full)) return;
  const raw = readFileSync(full, 'utf8');
  const pkg = JSON.parse(raw);
  const prev = pkg.version;
  pkg.version = nextVersion;
  if (dryRun) {
    console.log(`[dry-run] ${relPath}: ${prev} -> ${nextVersion}`);
    return;
  }
  writeFileSync(full, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
  console.log(`Updated ${relPath}: ${prev} -> ${nextVersion}`);
}

function updateChangelog(nextVersion, dryRun) {
  const changelogPath = resolve('CHANGELOG.md');
  if (!existsSync(changelogPath)) {
    console.warn('CHANGELOG.md not found; skipping.');
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  const content = readFileSync(changelogPath, 'utf8');
  if (content.includes(`## [${nextVersion}]`)) {
    console.log(`CHANGELOG.md already has an entry for ${nextVersion}.`);
    return;
  }
  if (content.includes('## [Unreleased]')) {
    console.log(`${dryRun ? '[dry-run] Would name' : 'Named'} the unreleased changes in CHANGELOG.md ${nextVersion}.`);
    if (!dryRun) writeFileSync(changelogPath, content.replace('## [Unreleased]', `## [${nextVersion}] - ${today}`), 'utf8');
    return;
  }
  const marker = 'and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).';
  const entry = `\n\n## [${nextVersion}] - ${today}\n\n### Changed\n- Release ${nextVersion}.`;
  if (dryRun) {
    console.log(`[dry-run] Would prepend CHANGELOG.md section "## [${nextVersion}] - ${today}"`);
    return;
  }
  if (content.includes(marker)) {
    writeFileSync(changelogPath, content.replace(marker, marker + entry), 'utf8');
  } else {
    writeFileSync(changelogPath, content.trimEnd() + entry + '\n', 'utf8');
  }
  console.log(`Updated CHANGELOG.md for ${nextVersion}.`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const currentPkg = JSON.parse(readFileSync(resolve('projects/ui/package.json'), 'utf8'));
  const targetVersion = opts.version ?? currentPkg.version;

  if (!isValidSemver(targetVersion)) {
    console.error(`Invalid semver version: "${targetVersion}". Expected e.g. 0.2.0`);
    process.exit(1);
  }

  console.log(`Preparing Arc-NG release v${targetVersion}${opts.dryRun ? ' (dry-run)' : ''}...`);

  if (!opts.skipBuild) {
    if (opts.dryRun) {
      console.log('[dry-run] Would run: npm run build');
    } else {
      console.log('Running full build (ui, blocks, Pro previews, tools, registry, docs)...');
      execSync('npm run build', { stdio: 'inherit' });
    }
  }

  // Validate public registry output exists
  const requiredArtifacts = [
    'registry/public/index.json',
    'registry/public/tokens.json',
  ];
  for (const rel of requiredArtifacts) {
    if (!existsSync(resolve(rel))) {
      console.error(`Missing required registry artifact: ${rel}`);
      if (!opts.dryRun) process.exit(1);
    } else {
      console.log(`Verified ${rel}`);
    }
  }

  if (opts.version) {
    for (const rel of PACKAGE_FILES) {
      updatePackageVersion(rel, targetVersion, opts.dryRun);
    }
    updateChangelog(targetVersion, opts.dryRun);
  } else {
    console.log('No --version passed; keeping existing package versions unchanged.');
  }

  console.log(
    opts.dryRun
      ? `Dry-run complete for v${targetVersion}. No files were modified.`
      : `Release v${targetVersion} prepared. Publish packages with npm publish when ready.`,
  );
}

main();
