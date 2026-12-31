/** A colour as OKLCH: lightness 0 to 1, chroma, and hue in degrees. */
type Oklch = readonly [lightness: number, chroma: number, hue: number];
/** Red, green and blue as light, 0 to 1. Values outside that range cannot be shown on a normal screen. */
type LinearRgb = readonly [number, number, number];

export interface BrandShades {
  readonly primary: string;
  readonly primaryHover: string;
  readonly primaryForeground: string;
  /** False when the colour had to change so that text in it, and on it, can be read. */
  readonly exact: boolean;
}

/** WCAG AA for normal text. */
const READABLE = 4.5;
const ON_LIGHT = 'oklch(0.985 0 0)';
const ON_DARK = 'oklch(0.16 0 0)';

/** `#ABC`, `abc` and `#aabbcc` become `#aabbcc`. Anything else is `null`. */
export function parseHex(value: string): string | null {
  const digits = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim())?.[1].toLowerCase();
  if (!digits) return null;
  return `#${digits.length === 3 ? [...digits].map((digit) => digit + digit).join('') : digits}`;
}

const toLinear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const toGamma = (light: number) => (light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055);
const clamp = (value: number) => Math.min(1, Math.max(0, value));

function hexToOklch(hex: string): Oklch {
  const [r, g, b] = [1, 3, 5].map((start) => toLinear(parseInt(hex.slice(start, start + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(x, y),
    ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  ];
}

function toRgb([lightness, chroma, hue]: Oklch): LinearRgb {
  const x = chroma * Math.cos((hue * Math.PI) / 180);
  const y = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * x + 0.2158037573 * y) ** 3;
  const m = (lightness - 0.1055613458 * x - 0.0638541728 * y) ** 3;
  const s = (lightness - 0.0894841775 * x - 1.291485548 * y) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** The same colour, with less chroma if a screen cannot show it. */
function fit([lightness, chroma, hue]: Oklch): Oklch {
  let fitted = chroma;
  while (fitted > 0 && toRgb([lightness, fitted, hue]).some((part) => part < -0.0005 || part > 1.0005)) fitted -= 0.002;
  return [lightness, Math.max(0, fitted), hue];
}

const format = ([lightness, chroma, hue]: Oklch) =>
  `oklch(${+lightness.toFixed(4)} ${+chroma.toFixed(4)} ${chroma < 0.002 ? 0 : +hue.toFixed(2)})`;

/** Reads `oklch(L C H)` and `oklch(L C H / A)`, the only two forms the themes use. */
function parse(value: string): { readonly color: Oklch; readonly alpha: number } {
  const [lightness, chroma, hue, alpha = 1] = (value.match(/[\d.]+/g) ?? []).map(Number);
  return { color: [lightness, chroma, hue], alpha };
}

const luminance = ([r, g, b]: LinearRgb) => 0.2126 * clamp(r) + 0.7152 * clamp(g) + 0.0722 * clamp(b);

/** Contrast of two colours, from 1 to 21. A see-through `surface` is drawn on `behind` first. */
export function contrast(color: string, surface: string, behind = surface): number {
  const top = parse(surface);
  const below = toRgb(parse(behind).color);
  const drawn = toRgb(top.color).map((part, i) => {
    const mixed = toGamma(clamp(part)) * top.alpha + toGamma(clamp(below[i])) * (1 - top.alpha);
    return toLinear(mixed);
  }) as unknown as LinearRgb;
  const [high, low] = [luminance(toRgb(parse(color).color)), luminance(drawn)].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}

/** The closest hex value, for `<input type="color">`, which reads nothing else. */
export function toHex(value: string): string {
  const parts = toRgb(parse(value).color).map((part) => Math.round(toGamma(clamp(part)) * 255));
  return `#${parts.map((part) => part.toString(16).padStart(2, '0')).join('')}`;
}

/** True for reds that people may confuse with the red of errors and Delete buttons. */
export function looksLikeDanger(value: string): boolean {
  const [, chroma, hue] = parse(value).color;
  return chroma > 0.12 && hue > 12 && hue < 34;
}

/** A light fill in the colour, for the background of a chat message. */
export function brandSoft(hex: string, dark: boolean): string {
  const [, chroma, hue] = hexToOklch(hex);
  return format(fit([dark ? 0.28 : 0.955, Math.min(chroma, dark ? 0.05 : 0.025), hue]));
}

/**
 * Turns one brand colour into the three values a theme needs. It stays as it is when it can be
 * read on every surface. If not, it gets darker in light mode or lighter in dark mode until it can.
 */
export function brandShades(hex: string, dark: boolean, surfaces: readonly string[]): BrandShades {
  const [start, chroma, hue] = hexToOklch(hex);
  const background = surfaces[0];
  const primaryForeground = dark ? ON_DARK : ON_LIGHT;
  const step = dark ? 0.005 : -0.005;

  for (let lightness = start; lightness > 0 && lightness < 1; lightness += step) {
    const primary = format(lightness === start ? [start, chroma, hue] : fit([lightness, chroma, hue]));
    // Very dark and very light colours have no room left, so their hover goes the other way.
    const shift = dark ? (lightness > 0.9 ? -0.09 : 0.06) : lightness < 0.3 ? 0.14 : -0.06;
    const primaryHover = format(fit([lightness + shift, chroma, hue]));
    const readable =
      surfaces.every((surface) => contrast(primary, surface, background) >= READABLE) &&
      contrast(primaryForeground, primary) >= READABLE &&
      contrast(primaryForeground, primaryHover) >= READABLE;
    if (readable) return { primary, primaryHover, primaryForeground, exact: lightness === start };
  }
  // Pure black in light mode and pure white in dark mode.
  return dark
    ? { primary: 'oklch(1 0 0)', primaryHover: 'oklch(0.91 0 0)', primaryForeground, exact: start >= 1 }
    : { primary: 'oklch(0 0 0)', primaryHover: 'oklch(0.36 0 0)', primaryForeground, exact: start <= 0 };
}
