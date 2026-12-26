import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';

type StyleEntry = string | { readonly input: string; readonly inject?: boolean };

interface BuildTarget {
  options?: { styles?: StyleEntry[] };
}

interface WorkspaceProject {
  readonly projectType?: string;
  readonly root?: string;
  readonly sourceRoot?: string;
  readonly architect?: { build?: BuildTarget };
  readonly targets?: { build?: BuildTarget };
}

interface Workspace {
  readonly projects?: Readonly<Record<string, WorkspaceProject>>;
}

export interface AppStyles {
  /** Folder of the application, empty for the workspace itself. */
  readonly root: string;
  /** Folder with the app's source, such as `src`. */
  readonly sourceRoot: string;
  /** Global stylesheet that gets the Tailwind and token imports, relative to the workspace. */
  readonly stylesheet: string;
  /** The app has no styles of its own yet, only imports and comments. */
  readonly unstyled: boolean;
  /** Adds `stylesheet` to `angular.json`. Missing when it is already there. */
  readonly register?: () => 'registered' | 'manual';
  /** Sass or Less files that load Tailwind themselves, which `stylesheet` now does. */
  readonly duplicates: readonly string[];
}

const TAILWIND = String.raw`tailwindcss(?:/[^"']*)?`;

/** Finds the last `@import` of `target`, a regular expression. Ignores comments. */
function findImport(css: string, target: string): { readonly end: number } | null {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, (comment) => ' '.repeat(comment.length));
  const pattern = new RegExp(String.raw`@(?:import|use)\s+(?:url\(\s*)?["']${target}["'][^;\n]*;?`, 'g');
  const match = [...withoutComments.matchAll(pattern)].at(-1);
  return match ? { end: match.index + match[0].length } : null;
}

/** Whether a stylesheet has only comments and the imports this CLI adds. Any other import may be the app's own styles. */
function isBlank(css: string): boolean {
  return css
    .replace(/^\uFEFF/, '')
    .replace(/\/\*[\s\S]*?\*\/|^\s*\/\/[^\n]*/gm, '')
    .replace(/@(?:import|use)\s+["'](?:tailwindcss|[^"']*arc-(?:tokens|base)\.css)["']\s*;?/g, '')
    .trim() === '';
}

/** Reads `angular.json`, which may contain comments and trailing commas. */
function readWorkspace(cwd: string): { workspace: Workspace; raw: string; plainJson: boolean } {
  const raw = readFileSync(join(cwd, 'angular.json'), 'utf8').replace(/^\uFEFF/, '');
  try {
    return { workspace: JSON.parse(raw) as Workspace, raw, plainJson: true };
  } catch {
    const json = raw
      .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_match, text?: string) => text ?? '')
      .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_match, text?: string) => text ?? '');
    try {
      return { workspace: JSON.parse(json) as Workspace, raw, plainJson: false };
    } catch {
      throw new Error('angular.json is not valid JSON. Fix it, then run "arc-ng init" again.');
    }
  }
}

/** Finds the stylesheet the app really loads, so the design tokens reach the page. Writes nothing. */
export function findAppStyles(cwd: string, projectName: string | undefined): AppStyles {
  const { workspace, raw, plainJson } = readWorkspace(cwd);
  const apps = Object.entries(workspace.projects ?? {}).filter(
    ([, project]) => project.projectType !== 'library' && (project.architect ?? project.targets)?.build,
  );
  const names = apps.map(([name]) => name).join(', ');
  if (apps.length === 0) throw new Error('angular.json has no application to set up.');
  if (!projectName && apps.length > 1) {
    throw new Error(`This workspace has several applications: ${names}. Choose one with --project <name>.`);
  }
  const app = projectName ? apps.find(([name]) => name === projectName) : apps[0];
  if (!app) throw new Error(`There is no application "${projectName}" in angular.json. Choose one of: ${names}.`);

  const [name, project] = app;
  const root = project.root ?? '';
  const sourceRoot = project.sourceRoot ?? posix.join(root, 'src');
  const build = (project.architect ?? project.targets)!.build!;
  const styles = build.options?.styles ?? [];
  const own = styles
    .filter((entry) => typeof entry === 'string' || entry.inject !== false)
    .map((entry) => posix.normalize(typeof entry === 'string' ? entry : entry.input))
    .filter((path) => !path.startsWith('node_modules/') && existsSync(join(cwd, path)));
  const loadsTailwind = (path: string) => findImport(readFileSync(join(cwd, path), 'utf8'), TAILWIND) !== null;

  const css = own.filter((path) => path.endsWith('.css'));
  const existing = css.find(loadsTailwind) ?? css[0];
  const duplicates = own.filter((path) => !path.endsWith('.css') && loadsTailwind(path));
  const unstyled = own.every((path) => isBlank(readFileSync(join(cwd, path), 'utf8')));
  if (existing) return { root, sourceRoot, stylesheet: existing, unstyled, duplicates };

  // Tailwind 4 does not work inside Sass or Less, so it gets a CSS file of its own.
  const stylesheet = posix.join(sourceRoot, 'arc-ng.css');
  const register = (): 'registered' | 'manual' => {
    // Rewriting the file would drop its comments.
    if (!plainJson) return 'manual';
    build.options = { ...build.options, styles: [stylesheet, ...styles] };
    const indent = /^[ \t]+(?=")/m.exec(raw)?.[0] ?? '  ';
    const eol = raw.includes('\r\n') ? '\r\n' : '\n';
    const json = JSON.stringify(workspace, null, indent) + (raw.endsWith('\n') ? '\n' : '');
    writeFileSync(join(cwd, 'angular.json'), json.replaceAll('\n', eol), 'utf8');
    return 'registered';
  };
  return { root, sourceRoot, stylesheet, unstyled, register, duplicates };
}

/** Adds the Tailwind import and those of `files`, in that order, where they are missing. */
export function addStyleImports(path: string, files: readonly string[]): void {
  let css = existsSync(path) ? readFileSync(path, 'utf8') : '';
  const before = css;
  const eol = css.includes('\r\n') ? '\r\n' : '\n';

  if (!findImport(css, TAILWIND)) {
    const start = /^\uFEFF?(?:@charset[^;]*;\s*)?/.exec(css)![0].length;
    css = `${css.slice(0, start)}@import "tailwindcss";${eol}${css.slice(start)}`;
  }
  let previous = TAILWIND;
  for (const file of files) {
    const target = String.raw`(?:\./)?` + file.replace(/^\.\//, '').replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
    if (!findImport(css, target)) {
      const { end } = findImport(css, previous)!;
      css = `${css.slice(0, end)}${eol}@import "${file}";${css.slice(end)}`;
    }
    previous = target;
  }
  if (css === before) return;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, css, 'utf8');
}
