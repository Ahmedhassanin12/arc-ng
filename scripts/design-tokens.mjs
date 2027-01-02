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
  if (alias) return resolveToken(tokens, alias[1]);
  const mix = /^color-mix\(in oklab, var\(--([\w-]+)\)(?: (\d+)%)?, (?:var\(--([\w-]+)\)|(white|black))(?: (\d+)%)?\)$/.exec(value);
  if (!mix) return value;
  const [, first, firstShare, second, plain, secondShare] = mix;
  const share = firstShare ? Number(firstShare) / 100 : 1 - Number(secondShare) / 100;
  return mixColors(resolveToken(tokens, first), second ? resolveToken(tokens, second) : plain === 'white' ? 'oklch(1 0 0)' : 'oklch(0 0 0)', share);
}

/** What `color-mix(in oklab, first share, second)` gives. */
function mixColors(first, second, share) {
  const [x, y] = [first, second].map((value) => {
    const [lightness, chroma, hue] = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value).slice(1).map(Number);
    return [lightness, chroma * Math.cos((hue * Math.PI) / 180), chroma * Math.sin((hue * Math.PI) / 180)];
  });
  const [lightness, a, b] = x.map((part, i) => part * share + y[i] * (1 - share));
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return `oklch(${lightness.toFixed(4)} ${Math.hypot(a, b).toFixed(4)} ${hue.toFixed(2)})`;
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

const encode = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const decode = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
/** How strong a see-through black or white is. */
const SEE_THROUGH = /^oklch\(([01]) 0 0 \/ ([\d.]+)\)$/;

/** A short name people recognise: a hex code, or how strong a see-through black or white is. */
export function describeColor(value) {
  const tint = SEE_THROUGH.exec(value);
  if (tint) return `${tint[1] === '1' ? 'White' : 'Black'}, ${Math.round(Number(tint[2]) * 100)}%`;
  const channels = linearRgb(value).map((c) => Math.round(255 * encode(c)));
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/** Light of each channel. A list is a see-through colour and the surface below it, mixed as browsers do. */
function lightOf(value) {
  if (!Array.isArray(value)) return linearRgb(value);
  const tint = SEE_THROUGH.exec(value[0]);
  if (!tint) return linearRgb(value[0]);
  const strength = Number(tint[2]);
  return linearRgb(value[1]).map((c) => decode(encode(c) * (1 - strength) + Number(tint[1]) * strength));
}

export function contrast(first, second) {
  const [x, y] = [first, second].map((value) => {
    const [r, g, b] = lightOf(value);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  });
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
