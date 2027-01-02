import { brandShades, brandSoft } from './brand-color';

export type ThemePresetId =
  | 'glass'
  | 'midnight'
  | 'cinema'
  | 'coral'
  | 'moonlight'
  | 'indigo'
  | 'swiss'
  | 'arc';

export type MaterialId = 'flat' | 'glass' | 'frosted' | 'elevated' | 'brutal';
export type MaterialOverrideId = 'theme' | MaterialId;
export type DensityId = 'compact' | 'balanced' | 'airy';
export type DensityOverrideId = 'theme' | DensityId;
export type ButtonShapeId = 'sharp' | 'rounded' | 'pill';
export type ButtonShapeOverrideId = 'theme' | ButtonShapeId;
export type FontStyleId = 'grotesk' | 'bold' | 'fine' | 'system' | 'serif' | 'mono';
export type FontStyleOverrideId = 'theme' | FontStyleId;
export type RadiusId = '0rem' | '0.375rem' | '0.5rem' | '0.75rem' | '1rem';
export type AiModeId = 'theme' | 'default' | 'neutral';

export interface ThemeConfig {
  readonly preset: ThemePresetId;
  /** The visitor's own colour as `#rrggbb`. It replaces the main colour of the theme. */
  readonly brand: string | null;
  readonly material: MaterialOverrideId;
  readonly density: DensityOverrideId;
  readonly buttonShape: ButtonShapeOverrideId;
  readonly fontStyle: FontStyleOverrideId;
  readonly radius: RadiusId;
  readonly aiMode: AiModeId;
}

export interface ThemeModeTokens {
  readonly background: string;
  readonly card: string;
  readonly popover: string;
  readonly muted: string;
  readonly accent: string;
  readonly border: string;
  readonly outline: string;
  readonly input: string;
  readonly foreground: string;
  readonly mutedForeground: string;
  readonly primary: string;
  readonly primaryHover: string;
  readonly primaryForeground: string;
  readonly ai: string;
  readonly aiText: string;
  readonly aiSoft: string;
  readonly aiForeground: string;
  readonly chart1: string;
  readonly chart2: string;
  readonly chart3: string;
  readonly panelEdge: string;
}

export interface ThemePreset {
  readonly id: ThemePresetId;
  readonly label: string;
  readonly tagLabel: string;
  readonly preferredMode: 'light' | 'dark';
  readonly defaultMaterial: MaterialId;
  readonly defaultDensity: DensityId;
  readonly defaultButtonShape: ButtonShapeId;
  readonly defaultButtonRadius: string;
  readonly defaultButtonWeight: string;
  readonly defaultFontStyle: FontStyleId;
  readonly defaultRadius: RadiusId;
  /** Shape of the buttons, in words. */
  readonly buttonLabel: string;
  readonly swatches: readonly [string, string, string, string];
  readonly light: ThemeModeTokens;
  readonly dark: ThemeModeTokens;
}

export interface FontStyleSpec {
  readonly id: FontStyleId;
  readonly family: string;
  readonly headingWeight: string;
  readonly headingTracking: string;
  readonly bodyTracking: string;
}

export interface DensitySpec {
  readonly id: DensityId;
  readonly label: string;
  readonly spacing: string;
}

export interface MaterialOption {
  readonly value: MaterialOverrideId;
  readonly label: string;
}

export interface RadiusPreset {
  readonly value: RadiusId;
  /** Size of the corners of a card. */
  readonly label: string;
}

export interface AiModeOption {
  readonly value: AiModeId;
  readonly label: string;
}

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  preset: 'arc',
  brand: null,
  material: 'theme',
  density: 'theme',
  buttonShape: 'theme',
  fontStyle: 'theme',
  radius: '0.75rem',
  aiMode: 'theme',
};

export const DENSITY_SPECS: Readonly<Record<DensityId, DensitySpec>> = {
  compact: { id: 'compact', label: 'Compact', spacing: '0.225rem' },
  balanced: { id: 'balanced', label: 'Balanced', spacing: '0.25rem' },
  airy: { id: 'airy', label: 'Airy', spacing: '0.27rem' },
};

const GROTESK = '"Hanken Grotesk Variable", ui-sans-serif, system-ui, sans-serif';

/** Only fonts that Arc-NG uses already, and fonts that every computer has. */
export const FONT_STYLE_SPECS: Readonly<Record<FontStyleId, FontStyleSpec>> = {
  grotesk: { id: 'grotesk', family: GROTESK, headingWeight: '600', headingTracking: '-0.02em', bodyTracking: '0em' },
  bold: { id: 'bold', family: GROTESK, headingWeight: '700', headingTracking: '-0.03em', bodyTracking: '0em' },
  fine: { id: 'fine', family: GROTESK, headingWeight: '500', headingTracking: '-0.02em', bodyTracking: '0.012em' },
  system: { id: 'system', family: 'system-ui, sans-serif', headingWeight: '600', headingTracking: '-0.02em', bodyTracking: '0em' },
  serif: { id: 'serif', family: 'Georgia, "Times New Roman", serif', headingWeight: '600', headingTracking: '-0.015em', bodyTracking: '0em' },
  mono: {
    id: 'mono',
    family: '"JetBrains Mono Variable", ui-monospace, monospace',
    headingWeight: '600',
    headingTracking: '-0.02em',
    bodyTracking: '0em',
  },
};

/** The package that holds a font. The fonts of the computer need none. */
const FONT_PACKAGES: Partial<Record<FontStyleId, string>> = {
  grotesk: '@fontsource-variable/hanken-grotesk',
  bold: '@fontsource-variable/hanken-grotesk',
  fine: '@fontsource-variable/hanken-grotesk',
  mono: '@fontsource-variable/jetbrains-mono',
};

const DEFAULT_AI_LIGHT = {
  ai: 'oklch(0.525 0.185 256.2)',
  aiText: 'oklch(0.525 0.185 256.2)',
  aiSoft: 'oklch(0.955 0.025 256)',
  aiForeground: 'oklch(1 0 0)',
} as const;

const DEFAULT_AI_DARK = {
  ai: 'oklch(0.535 0.185 256.2)',
  aiText: 'oklch(0.69 0.14 256.2)',
  aiSoft: 'oklch(0.28 0.05 256)',
  aiForeground: 'oklch(1 0 0)',
} as const;

/** Ready themes to start from: colours, finish, spacing, buttons, corners and type. */
export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: 'arc',
    label: 'Arc Studio',
    tagLabel: 'Flat',
    preferredMode: 'light',
    defaultMaterial: 'flat',
    defaultDensity: 'balanced',
    defaultButtonShape: 'rounded',
    defaultButtonRadius: '0.5rem',
    defaultButtonWeight: '500',
    defaultFontStyle: 'grotesk',
    defaultRadius: '0.75rem',
    buttonLabel: '8px',
    swatches: [
      'oklch(0.18 0 0)',
      'oklch(0.47 0 0)',
      'oklch(0.915 0 0)',
      'oklch(0.525 0.185 256.2)',
    ],
    light: {
      background: 'oklch(0.985 0 0)',
      card: 'oklch(1 0 0)',
      popover: 'oklch(1 0 0)',
      muted: 'oklch(0.967 0 0)',
      accent: 'oklch(0.905 0 0)',
      border: 'oklch(0.915 0 0)',
      outline: 'oklch(0.85 0 0)',
      input: 'oklch(0.62 0 0)',
      foreground: 'oklch(0.16 0 0)',
      mutedForeground: 'oklch(0.47 0 0)',
      primary: 'oklch(0.18 0 0)',
      primaryHover: 'oklch(0.36 0 0)',
      primaryForeground: 'oklch(0.985 0 0)',
      ...DEFAULT_AI_LIGHT,
      chart1: 'oklch(0.5 0.16 255)',
      chart2: 'oklch(0.6 0.103 195)',
      chart3: 'oklch(0.66 0.138 75)',
      panelEdge: 'inset 0 0 transparent',
    },
    dark: {
      background: 'oklch(0.145 0 0)',
      card: 'oklch(0.18 0 0)',
      popover: 'oklch(0.235 0 0)',
      muted: 'oklch(0.215 0 0)',
      accent: 'oklch(0.31 0 0)',
      border: 'oklch(1 0 0 / 0.08)',
      outline: 'oklch(0.36 0 0)',
      input: 'oklch(0.54 0 0)',
      foreground: 'oklch(0.945 0 0)',
      mutedForeground: 'oklch(0.7 0 0)',
      primary: 'oklch(0.945 0 0)',
      primaryHover: 'oklch(0.85 0 0)',
      primaryForeground: 'oklch(0.16 0 0)',
      ...DEFAULT_AI_DARK,
      chart1: 'oklch(0.62 0.15 252)',
      chart2: 'oklch(0.69 0.108 190)',
      chart3: 'oklch(0.66 0.11 70)',
      panelEdge: 'inset 0 1px oklch(1 0 0 / 0.05)',
    },
  },
  {
    id: 'midnight',
    label: 'Midnight Green',
    tagLabel: 'Dark',
    preferredMode: 'dark',
    defaultMaterial: 'flat',
    defaultDensity: 'balanced',
    defaultButtonShape: 'pill',
    defaultButtonRadius: '9999px',
    defaultButtonWeight: '700',
    defaultFontStyle: 'bold',
    defaultRadius: '0.5rem',
    buttonLabel: 'Pill 700',
    swatches: [
      'oklch(0.145 0 0)',
      'oklch(0.185 0 0)',
      'oklch(0.47 0.155 148)',
      'oklch(0.785 0.195 148)',
    ],
    light: {
      background: 'oklch(0.985 0 0)',
      card: 'oklch(1 0 0)',
      popover: 'oklch(1 0 0)',
      muted: 'oklch(0.955 0 0)',
      accent: 'oklch(0.91 0 0)',
      border: 'oklch(0.89 0 0)',
      outline: 'oklch(0.78 0 0)',
      input: 'oklch(0.55 0 0)',
      foreground: 'oklch(0.145 0 0)',
      mutedForeground: 'oklch(0.43 0 0)',
      primary: 'oklch(0.47 0.155 148)',
      primaryHover: 'oklch(0.4 0.145 148)',
      primaryForeground: 'oklch(0.99 0 0)',
      ai: 'oklch(0.47 0.155 148)',
      aiText: 'oklch(0.42 0.145 148)',
      aiSoft: 'oklch(0.945 0.035 148)',
      aiForeground: 'oklch(0.99 0 0)',
      chart1: 'oklch(0.5 0.16 148)',
      chart2: 'oklch(0.55 0.14 195)',
      chart3: 'oklch(0.62 0.14 82)',
      panelEdge: 'inset 0 0 transparent',
    },
    dark: {
      background: 'oklch(0.145 0 0)',
      card: 'oklch(0.185 0 0)',
      popover: 'oklch(0.24 0 0)',
      muted: 'oklch(0.22 0 0)',
      accent: 'oklch(0.29 0 0)',
      border: 'oklch(1 0 0 / 0.09)',
      outline: 'oklch(1 0 0 / 0.22)',
      input: 'oklch(0.54 0 0)',
      foreground: 'oklch(0.985 0 0)',
      mutedForeground: 'oklch(0.73 0 0)',
      primary: 'oklch(0.785 0.195 148)',
      primaryHover: 'oklch(0.84 0.185 148)',
      primaryForeground: 'oklch(0.12 0 0)',
      ai: 'oklch(0.785 0.195 148)',
      aiText: 'oklch(0.8 0.18 148)',
      aiSoft: 'oklch(0.26 0.055 148)',
      aiForeground: 'oklch(0.12 0 0)',
      chart1: 'oklch(0.785 0.195 148)',
      chart2: 'oklch(0.7 0.12 195)',
      chart3: 'oklch(0.78 0.13 85)',
      panelEdge: 'inset 0 1px 0 oklch(1 0 0 / 0.05)',
    },
  },
  {
    id: 'cinema',
    label: 'Cinema Red',
    tagLabel: 'Dark',
    preferredMode: 'dark',
    defaultMaterial: 'flat',
    defaultDensity: 'compact',
    defaultButtonShape: 'sharp',
    defaultButtonRadius: '0.25rem',
    defaultButtonWeight: '700',
    defaultFontStyle: 'bold',
    defaultRadius: '0.375rem',
    buttonLabel: '4px sharp',
    swatches: [
      'oklch(0.1 0 0)',
      'oklch(0.175 0 0)',
      'oklch(0.51 0.225 27)',
      'oklch(0.96 0 0)',
    ],
    light: {
      background: 'oklch(0.98 0 0)',
      card: 'oklch(1 0 0)',
      popover: 'oklch(1 0 0)',
      muted: 'oklch(0.945 0 0)',
      accent: 'oklch(0.905 0 0)',
      border: 'oklch(0.87 0 0)',
      outline: 'oklch(0.74 0 0)',
      input: 'oklch(0.52 0 0)',
      foreground: 'oklch(0.13 0 0)',
      mutedForeground: 'oklch(0.42 0 0)',
      primary: 'oklch(0.49 0.225 27)',
      primaryHover: 'oklch(0.43 0.215 27)',
      primaryForeground: 'oklch(0.99 0 0)',
      ai: 'oklch(0.49 0.225 27)',
      aiText: 'oklch(0.45 0.215 27)',
      aiSoft: 'oklch(0.945 0.035 27)',
      aiForeground: 'oklch(0.99 0 0)',
      chart1: 'oklch(0.51 0.225 27)',
      chart2: 'oklch(0.48 0.08 250)',
      chart3: 'oklch(0.58 0.14 70)',
      panelEdge: 'inset 0 0 transparent',
    },
    dark: {
      background: 'oklch(0.1 0 0)',
      card: 'oklch(0.165 0 0)',
      popover: 'oklch(0.21 0 0)',
      muted: 'oklch(0.205 0 0)',
      accent: 'oklch(0.275 0 0)',
      border: 'oklch(1 0 0 / 0.11)',
      outline: 'oklch(1 0 0 / 0.2)',
      input: 'oklch(0.56 0 0)',
      foreground: 'oklch(0.98 0 0)',
      mutedForeground: 'oklch(0.74 0 0)',
      primary: 'oklch(0.51 0.225 27)',
      primaryHover: 'oklch(0.57 0.22 27)',
      primaryForeground: 'oklch(0.99 0 0)',
      ai: 'oklch(0.51 0.225 27)',
      aiText: 'oklch(0.74 0.16 27)',
      aiSoft: 'oklch(0.26 0.07 27)',
      aiForeground: 'oklch(0.99 0 0)',
      chart1: 'oklch(0.57 0.225 27)',
      chart2: 'oklch(0.74 0.06 250)',
      chart3: 'oklch(0.76 0.12 72)',
      panelEdge: 'inset 0 1px 0 oklch(1 0 0 / 0.06)',
    },
  },
  {
    id: 'coral',
    label: 'Frosted Coral',
    tagLabel: 'Frosted',
    preferredMode: 'dark',
    defaultMaterial: 'frosted',
    defaultDensity: 'compact',
    defaultButtonShape: 'rounded',
    defaultButtonRadius: '0.375rem',
    defaultButtonWeight: '500',
    defaultFontStyle: 'fine',
    defaultRadius: '0.75rem',
    buttonLabel: '6px',
    swatches: [
      'oklch(0.145 0.005 260)',
      'oklch(0.28 0.006 260)',
      'oklch(0.51 0.2 25)',
      'oklch(0.71 0.185 26)',
    ],
    light: {
      background: 'oklch(0.955 0.006 20)',
      card: 'oklch(1 0 0 / 0.82)',
      popover: 'oklch(1 0 0 / 0.92)',
      muted: 'oklch(0.96 0.004 20 / 0.72)',
      accent: 'oklch(0.91 0.01 20 / 0.8)',
      border: 'oklch(0.15 0 0 / 0.1)',
      outline: 'oklch(0.68 0.01 20 / 0.5)',
      input: 'oklch(0.56 0.012 20)',
      foreground: 'oklch(0.16 0.008 20)',
      mutedForeground: 'oklch(0.43 0.012 20)',
      primary: 'oklch(0.51 0.2 25)',
      primaryHover: 'oklch(0.45 0.2 25)',
      primaryForeground: 'oklch(0.99 0 0)',
      ai: 'oklch(0.51 0.2 25)',
      aiText: 'oklch(0.47 0.195 25)',
      aiSoft: 'oklch(0.945 0.032 25 / 0.9)',
      aiForeground: 'oklch(0.99 0 0)',
      chart1: 'oklch(0.55 0.2 25)',
      chart2: 'oklch(0.62 0.15 62)',
      chart3: 'oklch(0.52 0.16 258)',
      panelEdge: 'inset 0 1px 0 oklch(1 0 0 / 0.85), 0 12px 30px -12px oklch(0 0 0 / 0.12)',
    },
    dark: {
      background: 'oklch(0.145 0.005 260)',
      card: 'oklch(0.21 0.006 260 / 0.74)',
      popover: 'oklch(0.25 0.006 260 / 0.88)',
      muted: 'oklch(0.27 0.006 260 / 0.52)',
      accent: 'oklch(0.35 0.008 260 / 0.6)',
      border: 'oklch(1 0 0 / 0.12)',
      outline: 'oklch(1 0 0 / 0.2)',
      input: 'oklch(0.58 0.008 260)',
      foreground: 'oklch(0.96 0.004 260)',
      mutedForeground: 'oklch(0.73 0.008 260)',
      primary: 'oklch(0.71 0.185 26)',
      primaryHover: 'oklch(0.77 0.165 26)',
      primaryForeground: 'oklch(0.14 0.015 25)',
      ai: 'oklch(0.71 0.185 26)',
      aiText: 'oklch(0.78 0.15 26)',
      aiSoft: 'oklch(0.3 0.065 25 / 0.65)',
      aiForeground: 'oklch(0.14 0.015 25)',
      chart1: 'oklch(0.71 0.185 26)',
      chart2: 'oklch(0.78 0.14 68)',
      chart3: 'oklch(0.7 0.14 256)',
      panelEdge: 'inset 0 1px 0 oklch(1 0 0 / 0.14), 0 18px 40px -14px oklch(0 0 0 / 0.68)',
    },
  },
  {
    id: 'moonlight',
    label: 'Moonlight',
    tagLabel: 'Hairline',
    preferredMode: 'dark',
    defaultMaterial: 'flat',
    defaultDensity: 'compact',
    defaultButtonShape: 'rounded',
    defaultButtonRadius: '0.375rem',
    defaultButtonWeight: '500',
    defaultFontStyle: 'fine',
    defaultRadius: '0.5rem',
    buttonLabel: '6px',
    swatches: [
      'oklch(0.125 0.008 265)',
      'oklch(0.2 0.012 268)',
      'oklch(0.5 0.165 272)',
      'oklch(0.69 0.155 274)',
    ],
    light: {
      background: 'oklch(0.985 0.003 265)',
      card: 'oklch(1 0 0)',
      popover: 'oklch(1 0 0)',
      muted: 'oklch(0.96 0.005 266)',
      accent: 'oklch(0.918 0.012 268)',
      border: 'oklch(0.905 0.008 266)',
      outline: 'oklch(0.835 0.012 268)',
      input: 'oklch(0.585 0.018 268)',
      foreground: 'oklch(0.155 0.012 268)',
      mutedForeground: 'oklch(0.45 0.018 268)',
      primary: 'oklch(0.5 0.165 272)',
      primaryHover: 'oklch(0.44 0.165 272)',
      primaryForeground: 'oklch(0.99 0 0)',
      ai: 'oklch(0.5 0.165 272)',
      aiText: 'oklch(0.46 0.16 272)',
      aiSoft: 'oklch(0.948 0.025 272)',
      aiForeground: 'oklch(0.99 0 0)',
      chart1: 'oklch(0.52 0.165 272)',
      chart2: 'oklch(0.6 0.115 215)',
      chart3: 'oklch(0.62 0.14 158)',
      panelEdge: 'inset 0 0 transparent',
    },
    dark: {
      background: 'oklch(0.125 0.008 265)',
      card: 'oklch(0.165 0.01 266)',
      popover: 'oklch(0.208 0.012 268)',
      muted: 'oklch(0.195 0.011 267)',
      accent: 'oklch(0.275 0.018 268)',
      border: 'oklch(1 0 0 / 0.08)',
      outline: 'oklch(1 0 0 / 0.15)',
      input: 'oklch(0.54 0.018 268)',
      foreground: 'oklch(0.955 0.005 266)',
      mutedForeground: 'oklch(0.7 0.015 268)',
      primary: 'oklch(0.69 0.155 274)',
      primaryHover: 'oklch(0.76 0.135 274)',
      primaryForeground: 'oklch(0.11 0.02 272)',
      ai: 'oklch(0.69 0.155 274)',
      aiText: 'oklch(0.76 0.13 274)',
      aiSoft: 'oklch(0.26 0.055 272)',
      aiForeground: 'oklch(0.11 0.02 272)',
      chart1: 'oklch(0.69 0.155 274)',
      chart2: 'oklch(0.7 0.11 210)',
      chart3: 'oklch(0.74 0.12 158)',
      panelEdge: 'inset 0 1px 0 oklch(1 0 0 / 0.06)',
    },
  },
  {
    id: 'indigo',
    label: 'Slate Indigo',
    tagLabel: 'Elevated',
    preferredMode: 'light',
    defaultMaterial: 'elevated',
    defaultDensity: 'balanced',
    defaultButtonShape: 'rounded',
    defaultButtonRadius: '0.375rem',
    defaultButtonWeight: '600',
    defaultFontStyle: 'system',
    defaultRadius: '0.5rem',
    buttonLabel: '6px',
    swatches: [
      'oklch(0.2 0.045 252)',
      'oklch(0.34 0.055 254)',
      'oklch(0.49 0.225 276)',
      'oklch(0.72 0.175 278)',
    ],
    light: {
      background: 'oklch(0.978 0.006 250)',
      card: 'oklch(1 0 0)',
      popover: 'oklch(1 0 0)',
      muted: 'oklch(0.955 0.01 250)',
      accent: 'oklch(0.915 0.016 252)',
      border: 'oklch(0.905 0.014 252)',
      outline: 'oklch(0.835 0.02 252)',
      input: 'oklch(0.585 0.025 252)',
      foreground: 'oklch(0.2 0.045 252)',
      mutedForeground: 'oklch(0.44 0.032 252)',
      primary: 'oklch(0.49 0.225 276)',
      primaryHover: 'oklch(0.43 0.22 276)',
      primaryForeground: 'oklch(0.99 0 0)',
      ai: 'oklch(0.49 0.225 276)',
      aiText: 'oklch(0.45 0.215 276)',
      aiSoft: 'oklch(0.948 0.028 276)',
      aiForeground: 'oklch(0.99 0 0)',
      chart1: 'oklch(0.49 0.225 276)',
      chart2: 'oklch(0.58 0.15 205)',
      chart3: 'oklch(0.62 0.14 155)',
      panelEdge: '0 2px 5px -1px oklch(0.2 0.045 252 / 0.08), 0 1px 2px -1px oklch(0 0 0 / 0.05)',
    },
    dark: {
      background: 'oklch(0.16 0.038 252)',
      card: 'oklch(0.2 0.042 252)',
      popover: 'oklch(0.245 0.048 252)',
      muted: 'oklch(0.23 0.044 252)',
      accent: 'oklch(0.31 0.054 254)',
      border: 'oklch(0.9 0.04 252 / 0.12)',
      outline: 'oklch(0.88 0.04 252 / 0.22)',
      input: 'oklch(0.56 0.04 252)',
      foreground: 'oklch(0.96 0.01 252)',
      mutedForeground: 'oklch(0.75 0.028 252)',
      primary: 'oklch(0.72 0.175 278)',
      primaryHover: 'oklch(0.78 0.155 278)',
      primaryForeground: 'oklch(0.13 0.03 264)',
      ai: 'oklch(0.72 0.175 278)',
      aiText: 'oklch(0.79 0.14 278)',
      aiSoft: 'oklch(0.285 0.07 272)',
      aiForeground: 'oklch(0.13 0.03 264)',
      chart1: 'oklch(0.72 0.175 278)',
      chart2: 'oklch(0.72 0.13 200)',
      chart3: 'oklch(0.76 0.13 158)',
      panelEdge: 'inset 0 1px 0 oklch(1 0 0 / 0.08), 0 14px 32px -12px oklch(0.08 0.03 252 / 0.7)',
    },
  },
  {
    id: 'swiss',
    label: 'Swiss Brutal',
    tagLabel: 'Brutal',
    preferredMode: 'light',
    defaultMaterial: 'brutal',
    defaultDensity: 'airy',
    defaultButtonShape: 'sharp',
    defaultButtonRadius: '0rem',
    defaultButtonWeight: '700',
    defaultFontStyle: 'bold',
    defaultRadius: '0rem',
    buttonLabel: '0px sharp',
    swatches: [
      'oklch(0.975 0.008 90)',
      'oklch(0.15 0 0)',
      'oklch(0.51 0.205 36)',
      'oklch(0.75 0.185 42)',
    ],
    light: {
      background: 'oklch(0.972 0.008 90)',
      card: 'oklch(1 0 0)',
      popover: 'oklch(1 0 0)',
      muted: 'oklch(0.945 0.01 90)',
      accent: 'oklch(0.9 0.012 85)',
      border: 'oklch(0.16 0 0)',
      outline: 'oklch(0.16 0 0)',
      input: 'oklch(0.16 0 0)',
      foreground: 'oklch(0.14 0 0)',
      mutedForeground: 'oklch(0.38 0 0)',
      primary: 'oklch(0.51 0.205 36)',
      primaryHover: 'oklch(0.44 0.2 36)',
      primaryForeground: 'oklch(0.99 0 0)',
      ai: 'oklch(0.51 0.205 36)',
      aiText: 'oklch(0.46 0.195 36)',
      aiSoft: 'oklch(0.945 0.032 45)',
      aiForeground: 'oklch(0.99 0 0)',
      chart1: 'oklch(0.51 0.205 36)',
      chart2: 'oklch(0.16 0 0)',
      chart3: 'oklch(0.48 0.14 250)',
      panelEdge: '2px 2px 0 0 oklch(0.16 0 0)',
    },
    dark: {
      background: 'oklch(0.13 0.006 60)',
      card: 'oklch(0.17 0.006 60)',
      popover: 'oklch(0.2 0.006 60)',
      muted: 'oklch(0.22 0.006 60)',
      accent: 'oklch(0.28 0.008 60)',
      border: 'oklch(0.88 0.01 90)',
      outline: 'oklch(0.88 0.01 90)',
      input: 'oklch(0.88 0.01 90)',
      foreground: 'oklch(0.96 0.006 90)',
      mutedForeground: 'oklch(0.76 0.008 90)',
      primary: 'oklch(0.75 0.185 42)',
      primaryHover: 'oklch(0.81 0.165 44)',
      primaryForeground: 'oklch(0.13 0.01 40)',
      ai: 'oklch(0.75 0.185 42)',
      aiText: 'oklch(0.8 0.165 44)',
      aiSoft: 'oklch(0.27 0.055 40)',
      aiForeground: 'oklch(0.13 0.01 40)',
      chart1: 'oklch(0.75 0.185 42)',
      chart2: 'oklch(0.95 0.006 90)',
      chart3: 'oklch(0.72 0.12 245)',
      panelEdge: '2px 2px 0 0 oklch(0.88 0.01 90)',
    },
  },
  {
    id: 'glass',
    label: 'Soft Glass',
    tagLabel: 'Glass',
    preferredMode: 'light',
    defaultMaterial: 'glass',
    defaultDensity: 'airy',
    defaultButtonShape: 'pill',
    defaultButtonRadius: '9999px',
    defaultButtonWeight: '500',
    defaultFontStyle: 'system',
    defaultRadius: '1rem',
    buttonLabel: 'Pill',
    swatches: [
      'oklch(0.955 0.015 248)',
      'oklch(0.84 0.025 252)',
      'oklch(0.51 0.205 256)',
      'oklch(0.17 0.02 256)',
    ],
    light: {
      background: 'oklch(0.955 0.015 248)',
      card: 'oklch(1 0 0 / 0.76)',
      popover: 'oklch(1 0 0 / 0.88)',
      muted: 'oklch(0.97 0.008 248 / 0.68)',
      accent: 'oklch(0.92 0.018 250 / 0.78)',
      border: 'oklch(0.84 0.025 252 / 0.65)',
      outline: 'oklch(0.76 0.022 252 / 0.55)',
      input: 'oklch(0.55 0.028 252)',
      foreground: 'oklch(0.17 0.02 256)',
      mutedForeground: 'oklch(0.41 0.025 254)',
      primary: 'oklch(0.51 0.205 256)',
      primaryHover: 'oklch(0.45 0.205 256)',
      primaryForeground: 'oklch(0.99 0 0)',
      ai: 'oklch(0.51 0.205 256)',
      aiText: 'oklch(0.47 0.195 256)',
      aiSoft: 'oklch(0.94 0.035 254 / 0.85)',
      aiForeground: 'oklch(0.99 0 0)',
      chart1: 'oklch(0.51 0.205 256)',
      chart2: 'oklch(0.6 0.13 210)',
      chart3: 'oklch(0.55 0.18 286)',
      panelEdge:
        'inset 0 1px 0 0 oklch(1 0 0 / 0.92), inset 0 0 0 1px oklch(1 0 0 / 0.35), 0 14px 36px -12px oklch(0.25 0.05 255 / 0.12), 0 2px 6px oklch(0 0 0 / 0.04)',
    },
    dark: {
      background: 'oklch(0.13 0.022 258)',
      card: 'oklch(0.22 0.024 256 / 0.68)',
      popover: 'oklch(0.25 0.026 256 / 0.84)',
      muted: 'oklch(0.28 0.022 256 / 0.45)',
      accent: 'oklch(0.36 0.03 256 / 0.56)',
      border: 'oklch(1 0 0 / 0.16)',
      outline: 'oklch(1 0 0 / 0.24)',
      input: 'oklch(0.64 0.022 254)',
      foreground: 'oklch(0.97 0.006 250)',
      mutedForeground: 'oklch(0.76 0.018 252)',
      primary: 'oklch(0.68 0.17 252)',
      primaryHover: 'oklch(0.74 0.155 252)',
      primaryForeground: 'oklch(0.12 0.02 258)',
      ai: 'oklch(0.68 0.17 252)',
      aiText: 'oklch(0.79 0.13 252)',
      aiSoft: 'oklch(0.32 0.075 256 / 0.6)',
      aiForeground: 'oklch(0.12 0.02 258)',
      chart1: 'oklch(0.72 0.16 252)',
      chart2: 'oklch(0.76 0.12 200)',
      chart3: 'oklch(0.74 0.14 290)',
      panelEdge:
        'inset 0 1px 0 0 oklch(1 0 0 / 0.28), inset 0 0 0 1px oklch(1 0 0 / 0.08), 0 18px 44px -14px oklch(0 0 0 / 0.65)',
    },
  },
];

export const MATERIAL_OPTIONS: readonly MaterialOption[] = [
  { value: 'theme', label: 'Theme' },
  { value: 'flat', label: 'Flat' },
  { value: 'glass', label: 'Glass' },
  { value: 'elevated', label: 'Elevated' },
  { value: 'brutal', label: 'Brutal' },
];

export const DENSITY_OPTIONS: readonly { readonly value: DensityOverrideId; readonly label: string }[] = [
  { value: 'theme', label: 'Theme' },
  { value: 'compact', label: 'Compact' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'airy', label: 'Airy' },
];

export const BUTTON_SHAPE_OPTIONS: readonly { readonly value: ButtonShapeOverrideId; readonly label: string }[] = [
  { value: 'theme', label: 'Theme' },
  { value: 'sharp', label: 'Sharp' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'pill', label: 'Pill' },
];

export const FONT_STYLE_OPTIONS: readonly { readonly value: FontStyleOverrideId; readonly label: string }[] = [
  { value: 'theme', label: 'Theme' },
  { value: 'system', label: 'System' },
  { value: 'grotesk', label: 'Grotesk' },
  { value: 'bold', label: 'Bold' },
  { value: 'fine', label: 'Fine' },
  { value: 'serif', label: 'Serif' },
  { value: 'mono', label: 'Mono' },
];

export const RADIUS_PRESETS: readonly RadiusPreset[] = [
  { value: '0rem', label: '0px' },
  { value: '0.375rem', label: '6px' },
  { value: '0.5rem', label: '8px' },
  { value: '0.75rem', label: '12px' },
  { value: '1rem', label: '16px' },
];

export const AI_MODE_OPTIONS: readonly AiModeOption[] = [
  { value: 'theme', label: 'Theme' },
  { value: 'default', label: 'Blue' },
  { value: 'neutral', label: 'Quiet' },
];

/** The colours a brand colour replaces. The chart colours are the default ones, checked for colour blindness. */
function withBrand(theme: ThemeModeTokens, brand: string | null, dark: boolean): ThemeModeTokens {
  if (!brand) return theme;
  const aiSoft = brandSoft(brand, dark);
  const { primary, primaryHover, primaryForeground } = brandShades(brand, dark, [theme.background, theme.card, aiSoft]);
  const { chart1, chart2, chart3 } = findPreset('arc')[dark ? 'dark' : 'light'];
  return {
    ...theme,
    primary,
    primaryHover,
    primaryForeground,
    ai: primary,
    aiText: primary,
    aiSoft,
    aiForeground: primaryForeground,
    chart1,
    chart2,
    chart3,
  };
}

/** The colours of one mode, with the visitor's own colour in place. */
export function resolveModeTokens(config: ThemeConfig, dark: boolean): ThemeModeTokens {
  return withBrand(findPreset(config.preset)[dark ? 'dark' : 'light'], config.brand, dark);
}

/** Whether the brand colour could be used unchanged in a mode. */
export function isBrandExact(config: ThemeConfig, dark: boolean): boolean {
  if (!config.brand) return true;
  const { background, card, aiSoft } = resolveModeTokens(config, dark);
  return brandShades(config.brand, dark, [background, card, aiSoft]).exact;
}

export function findPreset(id: ThemePresetId): ThemePreset {
  return THEME_PRESETS.find((preset) => preset.id === id) ?? THEME_PRESETS[0];
}

export function resolveMaterial(config: ThemeConfig): MaterialId {
  return config.material === 'theme' ? findPreset(config.preset).defaultMaterial : config.material;
}

export function resolveDensity(config: ThemeConfig): DensitySpec {
  const id = config.density === 'theme' ? findPreset(config.preset).defaultDensity : config.density;
  return DENSITY_SPECS[id];
}

export function resolveFontStyle(config: ThemeConfig): FontStyleSpec {
  const id = config.fontStyle === 'theme' ? findPreset(config.preset).defaultFontStyle : config.fontStyle;
  return FONT_STYLE_SPECS[id];
}

export function resolveButtonGeometry(config: ThemeConfig): { readonly radius: string; readonly weight: string; readonly label: string } {
  const preset = findPreset(config.preset);
  if (config.buttonShape === 'theme') {
    return { radius: preset.defaultButtonRadius, weight: preset.defaultButtonWeight, label: preset.buttonLabel };
  }
  if (config.buttonShape === 'sharp') return { radius: '0.25rem', weight: preset.defaultButtonWeight, label: '4px sharp' };
  if (config.buttonShape === 'pill') return { radius: '9999px', weight: preset.defaultButtonWeight, label: 'Pill' };
  return { radius: '0.5rem', weight: preset.defaultButtonWeight, label: '8px rounded' };
}

function resolveAiTokens(
  modeTokens: ThemeModeTokens,
  aiMode: AiModeId,
  dark: boolean,
): Pick<ThemeModeTokens, 'ai' | 'aiText' | 'aiSoft' | 'aiForeground'> {
  if (aiMode === 'default') {
    return dark ? DEFAULT_AI_DARK : DEFAULT_AI_LIGHT;
  }
  if (aiMode === 'neutral') {
    return dark
      ? {
          ai: 'oklch(0.88 0 0)',
          aiText: 'oklch(0.9 0 0)',
          aiSoft: 'oklch(0.25 0 0)',
          aiForeground: 'oklch(0.145 0 0)',
        }
      : {
          ai: 'oklch(0.22 0 0)',
          aiText: 'oklch(0.22 0 0)',
          aiSoft: 'oklch(0.935 0 0)',
          aiForeground: 'oklch(0.99 0 0)',
        };
  }
  return {
    ai: modeTokens.ai,
    aiText: modeTokens.aiText,
    aiSoft: modeTokens.aiSoft,
    aiForeground: modeTokens.aiForeground,
  };
}

function resolveMaterialOverrides(
  material: MaterialId,
  base: ThemeModeTokens,
  dark: boolean,
): Pick<ThemeModeTokens, 'card' | 'popover' | 'border' | 'panelEdge'> {
  if (material === 'glass') {
    return dark
      ? {
          card: `color-mix(in oklch, ${base.card} 68%, transparent)`,
          popover: `color-mix(in oklch, ${base.popover} 84%, transparent)`,
          border: `color-mix(in oklch, ${base.foreground} 16%, transparent)`,
          panelEdge:
            'inset 0 1px 0 0 oklch(1 0 0 / 0.28), inset 0 0 0 1px oklch(1 0 0 / 0.08), 0 18px 44px -14px oklch(0 0 0 / 0.65)',
        }
      : {
          card: `color-mix(in oklch, ${base.card} 76%, transparent)`,
          popover: `color-mix(in oklch, ${base.popover} 88%, transparent)`,
          border: `color-mix(in oklch, ${base.outline} 65%, transparent)`,
          panelEdge:
            'inset 0 1px 0 0 oklch(1 0 0 / 0.92), inset 0 0 0 1px oklch(1 0 0 / 0.35), 0 14px 36px -12px oklch(0.25 0.05 255 / 0.12), 0 2px 6px oklch(0 0 0 / 0.04)',
        };
  }
  if (material === 'elevated') {
    return {
      card: base.card,
      popover: base.popover,
      border: base.border,
      panelEdge: dark
        ? 'inset 0 1px 0 oklch(1 0 0 / 0.08), 0 14px 32px -12px oklch(0 0 0 / 0.65)'
        : '0 2px 5px -1px oklch(0.2 0.04 252 / 0.08), 0 1px 2px -1px oklch(0 0 0 / 0.05)',
    };
  }
  if (material === 'brutal') {
    return {
      card: base.card,
      popover: base.popover,
      border: dark ? 'oklch(0.88 0.01 90)' : 'oklch(0.16 0 0)',
      panelEdge: dark ? '2px 2px 0 0 oklch(0.88 0.01 90)' : '2px 2px 0 0 oklch(0.16 0 0)',
    };
  }
  if (material === 'flat') {
    return {
      card: base.card,
      popover: base.popover,
      border: base.border,
      panelEdge: dark ? 'inset 0 1px 0 oklch(1 0 0 / 0.06)' : 'inset 0 0 transparent',
    };
  }
  return {
    card: base.card,
    popover: base.popover,
    border: base.border,
    panelEdge: base.panelEdge,
  };
}

const DEFAULT_BRAND = {
  light: { brand: 'oklch(0.47 0.205 263)', foreground: 'oklch(1 0 0)', text: 'oklch(0.47 0.205 263)' },
  dark: { brand: 'oklch(0.45 0.19 263)', foreground: 'oklch(1 0 0)', text: 'oklch(0.75 0.12 261)' },
} as const;

/**
 * The strong colour of marketing blocks. Arc Studio has its own blue. Every other theme uses its main
 * colour, in the deeper shade of light mode, because these blocks carry large areas of it. In dark mode
 * a nearly black one would be lost on the page, so there the light shade is used.
 */
function resolveMarketingBrand(config: ThemeConfig, dark: boolean): Readonly<Record<string, string>> {
  const mode = dark ? 'dark' : 'light';
  const own = resolveModeTokens(config, dark);
  const deep = resolveModeTokens(config, false);
  const lost = dark && Number(/oklch\(([\d.]+)/.exec(deep.primary)?.[1] ?? 1) < 0.3;
  const base = lost ? own : deep;
  const { brand, foreground, text } =
    config.preset === 'arc' && !config.brand
      ? DEFAULT_BRAND[mode]
      : { brand: base.primary, foreground: base.primaryForeground, text: own.aiText };
  return {
    '--brand': brand,
    '--brand-foreground': foreground,
    '--brand-text': text,
    '--brand-hover': dark ? 'color-mix(in oklab, var(--brand), white 12%)' : 'color-mix(in oklab, var(--brand), black 14%)',
    '--brand-soft': `color-mix(in oklab, var(--brand) ${dark ? 26 : 8}%, var(--card))`,
  };
}

/** Resolves the full package of CSS custom properties for a design system configuration and mode. */
export function resolveThemeTokens(config: ThemeConfig, dark: boolean): Readonly<Record<string, string>> {
  const modeTokens = resolveModeTokens(config, dark);
  const material = resolveMaterial(config);
  const density = resolveDensity(config);
  const font = resolveFontStyle(config);
  const buttons = resolveButtonGeometry(config);
  const surfaceMaterial =
    config.material === 'theme'
      ? {
          card: modeTokens.card,
          popover: modeTokens.popover,
          border: modeTokens.border,
          panelEdge: modeTokens.panelEdge,
        }
      : resolveMaterialOverrides(material, modeTokens, dark);
  const ai = resolveAiTokens(modeTokens, config.aiMode, dark);

  return {
    '--background': modeTokens.background,
    '--card': surfaceMaterial.card,
    '--popover': surfaceMaterial.popover,
    '--muted': modeTokens.muted,
    '--accent': modeTokens.accent,
    '--border': surfaceMaterial.border,
    '--outline': modeTokens.outline,
    '--input': modeTokens.input,
    '--foreground': modeTokens.foreground,
    '--card-foreground': modeTokens.foreground,
    '--popover-foreground': modeTokens.foreground,
    '--secondary-foreground': modeTokens.foreground,
    '--accent-foreground': modeTokens.foreground,
    '--muted-foreground': modeTokens.mutedForeground,
    '--primary': modeTokens.primary,
    '--primary-hover': modeTokens.primaryHover,
    '--primary-foreground': modeTokens.primaryForeground,
    '--ring': modeTokens.primary,
    '--ai': ai.ai,
    '--ai-text': ai.aiText,
    '--ai-soft': ai.aiSoft,
    '--ai-foreground': ai.aiForeground,
    ...resolveMarketingBrand(config, dark),
    '--chart-1': modeTokens.chart1,
    '--chart-2': modeTokens.chart2,
    '--chart-3': modeTokens.chart3,
    '--panel-edge': surfaceMaterial.panelEdge,
    '--radius': config.radius,
    '--spacing': density.spacing,
    '--arc-font': font.family,
    '--arc-heading-weight': font.headingWeight,
    '--arc-heading-tracking': font.headingTracking,
    '--arc-body-tracking': font.bodyTracking,
    '--arc-btn-radius': buttons.radius,
    '--arc-btn-weight': buttons.weight,
  };
}

function formatBlock(selector: string, entries: readonly (readonly [string, string])[]): string {
  const lines = entries.map(([key, value]) => `  ${key}: ${value};`);
  return `${selector} {\n${lines.join('\n')}\n}`;
}

/** Set once, because they are the same in both modes. */
const SHARED_KEYS = [
  '--radius',
  '--spacing',
  '--arc-font',
  '--arc-heading-weight',
  '--arc-heading-tracking',
  '--arc-body-tracking',
  '--arc-btn-radius',
  '--arc-btn-weight',
];
/** What a prerendered page can use, because it is right in both modes. */
export function resolveSharedTokens(config: ThemeConfig): Readonly<Record<string, string>> {
  return Object.fromEntries(Object.entries(resolveThemeTokens(config, false)).filter(([key]) => SHARED_KEYS.includes(key)));
}

/** These follow another token in `tokens.css`, so an app does not need to set them again. */
const DERIVED_KEYS = ['--card-foreground', '--popover-foreground', '--secondary-foreground', '--accent-foreground', '--ring', '--brand-hover', '--brand-soft'];

function formatTokens(config: ThemeConfig): string {
  const light = Object.entries(resolveThemeTokens(config, false)).filter(([key]) => !DERIVED_KEYS.includes(key));
  const dark = Object.entries(resolveThemeTokens(config, true)).filter(
    ([key]) => !DERIVED_KEYS.includes(key) && !SHARED_KEYS.includes(key),
  );
  return `${formatBlock(':root, .light', light)}\n\n${formatBlock('.dark', dark)}`;
}

/** Only the tokens. The rules that use them are in this website's `styles.css`. */
export function generateSiteCss(config: ThemeConfig): string {
  return formatTokens(config);
}

/** Lights behind see-through panels: size and place, colour, and strength in light and dark mode. */
const LIGHTS = {
  glass: [
    ['60rem 36rem at 8% -6%', '--primary', 20, 26],
    ['50rem 34rem at 96% 8%', '--chart-2', 18, 20],
    ['48rem 32rem at 52% 108%', '--chart-3', 14, 16],
  ],
  frosted: [
    ['55rem 32rem at 12% 0%', '--primary', 16, 22],
    ['52rem 34rem at 92% 95%', '--chart-2', 13, 15],
  ],
} as const;

/** On `body`, because the page colour of an app is there and would cover anything on `html`. */
function formatGlass(material: 'glass' | 'frosted'): string {
  const lights = (mode: 2 | 3) =>
    LIGHTS[material]
      .map((light) => `    radial-gradient(${light[0]}, color-mix(in oklch, var(${light[1]}) ${light[mode]}%, transparent), transparent 62%)`)
      .join(',\n');
  const filter = material === 'glass' ? 'blur(22px) saturate(175%)' : 'blur(16px) saturate(145%)';
  return `/* See-through panels. If an element around your whole app has bg-background, remove that class, or it hides the lights. */
body {
  background-color: var(--background);
  background-image:
${lights(2)};
  background-attachment: fixed;
}
.dark body, body.dark {
  background-image:
${lights(3)};
}
.bg-card, .bg-popover {
  -webkit-backdrop-filter: ${filter};
  backdrop-filter: ${filter};
}
@media (prefers-reduced-transparency: reduce) {
  :root, .light { --card: oklch(1 0 0); --popover: oklch(1 0 0); }
  .dark { --card: oklch(0.19 0.015 256); --popover: oklch(0.23 0.018 256); }
  body, .dark body, body.dark { background-image: none; }
  .bg-card, .bg-popover { -webkit-backdrop-filter: none; backdrop-filter: none; }
}`;
}

/** The CSS a visitor copies into an app. It is outside a layer, so it wins over `tokens.css`. */
export function generateThemeCss(config: ThemeConfig): string {
  const material = resolveMaterial(config);
  const fontPackage = FONT_PACKAGES[resolveFontStyle(config).id];
  const parts = [
    `/* Arc-NG theme, made from ${findPreset(config.preset).label}${config.brand ? ' with your brand colour' : ''}.
   Paste it at the end of your styles.css, below every @import. */`,
    ...(fontPackage
      ? [`/* Font: run "npm install ${fontPackage}",
   then add @import "${fontPackage}"; at the top of your styles.css. */`]
      : []),
    formatTokens(config),
    `/* Type and buttons */
body { font-family: var(--arc-font); letter-spacing: var(--arc-body-tracking); }
:is(h1, h2, h3, .text-title, .text-figure) { font-weight: var(--arc-heading-weight); letter-spacing: var(--arc-heading-tracking); }
[data-slot="button"] { border-radius: var(--arc-btn-radius); font-weight: var(--arc-btn-weight); }
/* These scripts join their letters, so they need normal spacing. */
:is(:lang(ar), :lang(fa), :lang(ur)):is(*, .text-title) { letter-spacing: 0; }`,
  ];
  if (material === 'glass' || material === 'frosted') parts.push(formatGlass(material));
  return `${parts.join('\n\n')}\n`;
}
