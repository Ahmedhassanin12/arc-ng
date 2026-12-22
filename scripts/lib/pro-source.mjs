import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** Finds the private Pro repo, or returns `null` for a public-only build. */
export function resolveProDir(root) {
  const raw = process.env['ARC_NG_PRO_DIR'];
  if (raw !== undefined) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.toLowerCase() === 'none' || trimmed.toLowerCase() === 'false') {
      return null;
    }
    const resolved = resolve(trimmed);
    if (!existsSync(join(resolved, 'blocks'))) {
      throw new Error(
        `ARC_NG_PRO_DIR="${resolved}" does not contain a "blocks/" directory. Fix the path or set ARC_NG_PRO_DIR=none for a public-only build.`,
      );
    }
    return resolved;
  }
  const sibling = resolve(root, '..', 'arc-ng-pro');
  return existsSync(join(sibling, 'blocks')) ? sibling : null;
}

/** Lists every file below `dir`; empty when it does not exist. */
export function findFilesRecursive(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? findFilesRecursive(full) : entry.isFile() ? [full] : [];
  });
}
