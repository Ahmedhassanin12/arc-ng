/** Reads `tokens.css` for the design system page and the contrast tests, so both show and check the real values. */

const declarations = (block) =>
  Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((match) => [match[1], match[2].trim()]));

/** @returns every token of each theme, and the Tailwind theme values. */
export function readTokens(css) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const light = {};
  const dark = {};
  const theme = {};
  const themeStart = source.indexOf('@theme');
  for (const [, selector, block] of source.slice(0, themeStart).split('@media')[0].matchAll(/\n {2}([.:][^{]+)\{([^}]*)\}/g)) {
    Object.assign(selector.includes('.dark') ? dark : light, declarations(block));
  }
  for (const [, block] of source.slice(themeStart).matchAll(/@theme \w+ \{([^}]*)\}/g)) Object.assign(theme, declarations(block));
  return { light, dark: { ...light, ...dark }, theme };
}

/** Follows `var(--other)` to the value it ends at. */
export function resolveToken(tokens, name) {
  const value = tokens[name];
  if (value === undefined) throw new Error(`tokens.css has no --${name}.`);
  const alias = /^var\(--([\w-]+)\)$/.exec(value);
  return alias ? resolveToken(tokens, alias[1]) : value;
}

function linearRgb(value) {
  const parts = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (!parts) throw new Error(`"${value}" is not an opaque oklch colour.`);
  const [lightness, chroma, hue] = parts.slice(1).map(Number);
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => Math.min(1, Math.max(0, channel)));
}

/** A short name people recognise: a hex code, or how strong a see-through white is. */
export function describeColor(value) {
  const white = /^oklch\(1 0 0 \/ ([\d.]+)\)$/.exec(value);
  if (white) return `White, ${Math.round(Number(white[1]) * 100)}%`;
  const channels = linearRgb(value).map((c) => Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)));
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

export function contrast(first, second) {
  const [x, y] = [first, second].map((value) => {
    const [r, g, b] = linearRgb(value);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  });
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
