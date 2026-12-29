/** Layers only order the styles. A token works without one, and then wins over the tokens in the file. */
const LAYER = /^@layer\b/;

const withoutComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '');

function scopeOf(rules: readonly string[]): string {
  if (rules.some((rule) => /\.dark\b/.test(rule))) return 'dark';
  if (rules.some((rule) => /^@theme\b/.test(rule))) return 'theme';
  if (rules.some((rule) => /prefers-reduced-motion/.test(rule))) return 'reduced-motion';
  return 'light';
}

function walkDeclarations(css: string, visit: (name: string, part: string, rules: readonly string[]) => void): void {
  const open: string[] = [];
  for (const [, text = '', end] of withoutComments(css).matchAll(/([^{};]*)([{};])/g)) {
    const part = text.trim().replace(/\s+/g, ' ');
    if (end === '{') open.push(part);
    const name = end === '{' ? undefined : /^(--[\w-]+)\s*:/.exec(part)?.[1];
    if (name) visit(name, part, open.filter((rule) => !LAYER.test(rule)));
    if (end === '}') open.pop();
  }
}

/**
 * Lines of `latest` whose names `current` does not have in the same theme scope, each in its own rule.
 * They can be pasted at the end of `current`. Names are compared, not values, because the values are the app's to change.
 */
export function missingTokens(current: string, latest: string): string[] {
  const known = new Set<string>();
  walkDeclarations(current, (name, _part, rules) => known.add(`${scopeOf(rules)}\0${name}`));
  const missing = new Map<string, { readonly rules: readonly string[]; readonly lines: string[] }>();
  walkDeclarations(latest, (name, part, rules) => {
    if (known.has(`${scopeOf(rules)}\0${name}`)) return;
    const key = rules.join('{');
    const group = missing.get(key) ?? { rules, lines: [] };
    group.lines.push(`${part};`);
    missing.set(key, group);
  });
  return [...missing.values()].map(({ rules, lines }) =>
    [...rules.map((rule) => `${rule} {`), ...lines, ...rules.map(() => '}')].join(' '),
  );
}
