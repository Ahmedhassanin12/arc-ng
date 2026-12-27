/** Layers only order the styles. A token works without one, and then wins over the tokens in the file. */
const LAYER = /^@layer\b/;

const withoutComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '');

/**
 * Lines of `latest` whose names `current` does not have, each in its own rule. They can be pasted
 * at the end of `current`. Names are compared, not values, because the values are the app's to change.
 */
export function missingTokens(current: string, latest: string): string[] {
  const known = new Set([...withoutComments(current).matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
  const missing = new Map<string, { readonly rules: readonly string[]; readonly lines: string[] }>();
  const open: string[] = [];
  for (const [, text = '', end] of withoutComments(latest).matchAll(/([^{};]*)([{};])/g)) {
    const part = text.trim().replace(/\s+/g, ' ');
    if (end === '{') open.push(part);
    const name = end === '{' ? undefined : /^(--[\w-]+)\s*:/.exec(part)?.[1];
    if (name && !known.has(name)) {
      const rules = open.filter((rule) => !LAYER.test(rule));
      const key = rules.join('{');
      const group = missing.get(key) ?? { rules, lines: [] };
      group.lines.push(`${part};`);
      missing.set(key, group);
    }
    if (end === '}') open.pop();
  }
  return [...missing.values()].map(({ rules, lines }) =>
    [...rules.map((rule) => `${rule} {`), ...lines, ...rules.map(() => '}')].join(' '),
  );
}
