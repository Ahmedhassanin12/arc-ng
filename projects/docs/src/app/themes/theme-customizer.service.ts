import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { SITE_CONFIG } from '../site.config';
import { ThemeService, type ThemeMode } from '../theme.service';
import { parseHex } from './brand-color';
import {
  AI_MODE_OPTIONS,
  BUTTON_SHAPE_OPTIONS,
  DEFAULT_THEME_CONFIG,
  DENSITY_OPTIONS,
  FONT_STYLE_OPTIONS,
  MATERIAL_OPTIONS,
  RADIUS_PRESETS,
  THEME_PRESETS,
  findPreset,
  generateSiteCss,
  generateThemeCss,
  resolveButtonGeometry,
  resolveDensity,
  resolveMaterial,
  resolveSharedTokens,
  resolveThemeTokens,
  type ThemeConfig,
  type ThemePresetId,
} from './theme-presets';

/** The visitor's choices, kept until the next visit. */
const STORAGE_KEY = 'arc-ng-theme-customizer';
/** Finished CSS. The inline script in `index.html` adds it to every page before the first paint. */
const SITE_KEY = 'arc-ng-site-theme';
const STYLE_ID = 'arc-site-theme';

/** Names of the choices in a shared link. */
const LINK_NAMES = {
  preset: 'theme',
  brand: 'brand',
  radius: 'corners',
  fontStyle: 'font',
  material: 'finish',
  density: 'spacing',
  buttonShape: 'buttons',
  aiMode: 'ai',
} as const satisfies Record<keyof ThemeConfig, string>;

interface SavedTheme {
  readonly config: ThemeConfig;
  readonly dark: boolean;
  readonly applied: boolean;
  readonly modeBefore: ThemeMode;
}

/** Keeps every choice that is still known. The rest falls back to the theme's own. */
export function readConfig(raw: Partial<Record<keyof ThemeConfig, unknown>>): ThemeConfig {
  const oneOf = <T extends string>(options: readonly { readonly value: T }[], value: unknown, fallback: T): T =>
    options.find((option) => option.value === value)?.value ?? fallback;
  const preset = THEME_PRESETS.find((item) => item.id === raw.preset) ?? findPreset(DEFAULT_THEME_CONFIG.preset);
  return {
    preset: preset.id,
    brand: typeof raw.brand === 'string' ? parseHex(raw.brand) : null,
    material: oneOf(MATERIAL_OPTIONS, raw.material, 'theme'),
    density: oneOf(DENSITY_OPTIONS, raw.density, 'theme'),
    buttonShape: oneOf(BUTTON_SHAPE_OPTIONS, raw.buttonShape, 'theme'),
    fontStyle: oneOf(FONT_STYLE_OPTIONS, raw.fontStyle, 'theme'),
    radius: oneOf(RADIUS_PRESETS, raw.radius, preset.defaultRadius),
    aiMode: oneOf(AI_MODE_OPTIONS, raw.aiMode, 'theme'),
  };
}

/** Holds the theme a visitor builds, remembers it, and can use it on this whole website. */
@Injectable({ providedIn: 'root' })
export class ThemeCustomizerService {
  private readonly document = inject(DOCUMENT);
  private readonly window = isPlatformBrowser(inject(PLATFORM_ID)) ? this.document.defaultView : null;
  private readonly theme = inject(ThemeService);
  private readonly loaded = signal(false);
  private modeBefore: ThemeMode = 'system';

  private readonly current = signal<ThemeConfig>(DEFAULT_THEME_CONFIG);
  private readonly applied = signal(false);

  /** Every choice. */
  readonly config = this.current.asReadonly();
  /** True while this whole website uses the theme. */
  readonly appliedToSite = this.applied.asReadonly();
  /** Whether the preview is dark. Follows the website until the visitor chooses. */
  readonly previewDark = linkedSignal(() => this.theme.dark());

  /**
   * Mode of the preview, or nothing while the server prepares the page and nobody knows the
   * visitor's. The preview then looks like the page around it, so it does not flash on a refresh.
   */
  readonly previewMode = computed(() => (this.loaded() ? (this.previewDark() ? 'dark' : 'light') : undefined));

  readonly activePreset = computed(() => findPreset(this.current().preset));
  readonly previewTokens = computed(() =>
    this.loaded() ? resolveThemeTokens(this.current(), this.previewDark()) : resolveSharedTokens(this.current()),
  );
  readonly resolvedMaterial = computed(() => resolveMaterial(this.current()));
  readonly resolvedDensity = computed(() => resolveDensity(this.current()));
  readonly resolvedButtons = computed(() => resolveButtonGeometry(this.current()));
  readonly generatedCss = computed(() => generateThemeCss(this.current()));

  readonly isDefault = computed(() => {
    const config = this.current();
    return !this.applied() && (Object.keys(config) as (keyof ThemeConfig)[]).every((key) => config[key] === DEFAULT_THEME_CONFIG[key]);
  });

  /** Address that opens the customizer with these choices. */
  readonly shareUrl = computed(() => {
    const config = this.current();
    const preset = this.activePreset();
    const params = new URLSearchParams({ [LINK_NAMES.preset]: config.preset });
    if (config.brand) params.set(LINK_NAMES.brand, config.brand.slice(1));
    if (config.radius !== preset.defaultRadius) params.set(LINK_NAMES.radius, config.radius);
    for (const key of ['fontStyle', 'material', 'density', 'buttonShape', 'aiMode'] as const) {
      if (config[key] !== 'theme') params.set(LINK_NAMES[key], config[key]);
    }
    params.set('mode', this.previewDark() ? 'dark' : 'light');
    return `${this.window?.location.origin ?? SITE_CONFIG.siteUrl}/themes?${params}`;
  });

  constructor() {
    effect(() => {
      if (!this.loaded()) return;
      const config = this.current();
      const applied = this.applied();
      const saved: SavedTheme = { config, dark: this.previewDark(), applied, modeBefore: this.modeBefore };
      this.store(STORAGE_KEY, this.isDefault() ? null : JSON.stringify(saved));

      const root = this.document.documentElement;
      // Set by the script in `index.html`. The saved theme is drawn together with this.
      delete root.dataset['themeWaits'];
      if (applied) {
        const site = { system: config.preset, material: resolveMaterial(config), css: generateSiteCss(config) };
        this.store(SITE_KEY, JSON.stringify(site));
        this.siteStyle().textContent = site.css;
        root.dataset['arcSystem'] = site.system;
        root.dataset['arcMaterial'] = site.material;
      } else {
        this.store(SITE_KEY, null);
        this.document.getElementById(STYLE_ID)?.remove();
        delete root.dataset['arcSystem'];
        delete root.dataset['arcMaterial'];
      }
    });
  }

  /**
   * Brings back the last visit, or the theme of a shared link. On a prerendered page, call it
   * after the first render, because that has to match what the server prepared.
   */
  load(search: string): void {
    if (!this.window || this.loaded()) return;
    const saved = this.readSaved();
    if (saved) {
      this.current.set(readConfig(saved.config));
      this.modeBefore = saved.modeBefore ?? 'system';
      this.applied.set(saved.applied === true);
      if (!saved.applied) this.previewDark.set(saved.dark === true);
    }
    const params = new URLSearchParams(search);
    if (Object.values(LINK_NAMES).some((name) => params.has(name))) {
      const raw = Object.entries(LINK_NAMES).map(([key, name]) => [key, params.get(name)]);
      this.current.set(readConfig(Object.fromEntries(raw)));
      const mode = params.get('mode') ?? this.activePreset().preferredMode;
      this.setPreviewDark(mode === 'dark');
    }
    this.loaded.set(true);
  }

  /** Changes some choices and keeps the others. */
  update(change: Partial<ThemeConfig>): void {
    this.current.update((config) => ({ ...config, ...change }));
  }

  /** Starts again from a ready theme. The visitor's own colour stays. */
  selectPreset(id: ThemePresetId): void {
    const preset = findPreset(id);
    this.current.update(({ brand }) => ({ ...DEFAULT_THEME_CONFIG, preset: id, brand, radius: preset.defaultRadius }));
    this.setPreviewDark(preset.preferredMode === 'dark');
  }

  /** While the website uses the theme, it changes together with the preview. */
  setPreviewDark(dark: boolean): void {
    if (this.applied()) this.theme.setMode(dark ? 'dark' : 'light');
    this.previewDark.set(dark);
  }

  setAppliedToSite(apply: boolean): void {
    if (apply === this.applied()) return;
    const dark = this.previewDark();
    if (apply) this.modeBefore = this.theme.mode();
    this.applied.set(apply);
    this.theme.setMode(apply ? (dark ? 'dark' : 'light') : this.modeBefore);
    this.previewDark.set(dark);
  }

  reset(): void {
    this.setAppliedToSite(false);
    this.current.set(DEFAULT_THEME_CONFIG);
    this.previewDark.set(this.theme.dark());
  }

  private siteStyle(): HTMLElement {
    const existing = this.document.getElementById(STYLE_ID);
    if (existing) return existing;
    const style = this.document.createElement('style');
    style.id = STYLE_ID;
    return this.document.head.appendChild(style);
  }

  private readSaved(): SavedTheme | null {
    try {
      const saved = JSON.parse(this.window?.localStorage.getItem(STORAGE_KEY) ?? 'null') as SavedTheme | null;
      return saved?.config ? saved : null;
    } catch {
      return null;
    }
  }

  private store(key: string, value: string | null): void {
    try {
      if (value === null) this.window?.localStorage.removeItem(key);
      else this.window?.localStorage.setItem(key, value);
    } catch {
      // Storage can be blocked. The choice then lasts until the page is closed.
    }
  }
}
