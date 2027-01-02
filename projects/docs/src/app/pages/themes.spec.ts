import { Location } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeService } from '../theme.service';
import { brandShades, contrast, parseHex, toHex } from '../themes/brand-color';
import { ThemeCustomizerService, readConfig } from '../themes/theme-customizer.service';
import {
  AI_MODE_OPTIONS,
  DEFAULT_THEME_CONFIG,
  MATERIAL_OPTIONS,
  THEME_PRESETS,
  generateThemeCss,
  resolveModeTokens,
  resolveThemeTokens,
} from '../themes/theme-presets';
import { ThemesPage } from './themes';

const BRANDS = ['#2563eb', '#4f46e5', '#15803d', '#ea580c', '#facc15', '#ec4899', '#000000', '#ffffff', '#808080', '#00ffff', '#ff0000', '#1e1b4b'];

describe('Brand colour', () => {
  it('reads the ways people write a hex colour', () => {
    expect(parseHex(' #2563EB ')).toBe('#2563eb');
    expect(parseHex('2563eb')).toBe('#2563eb');
    expect(parseHex('#abc')).toBe('#aabbcc');
    for (const wrong of ['', '#12', '#12345', 'red', '#gggggg']) expect(parseHex(wrong)).toBeNull();
  });

  it('keeps a colour that can be read exactly as it is', () => {
    const shades = brandShades('#4f46e5', false, ['oklch(0.985 0 0)', 'oklch(1 0 0)']);
    expect(shades.exact).toBe(true);
    expect(toHex(shades.primary)).toBe('#4f46e5');
  });

  it('can be read in every theme, in light and dark mode', () => {
    for (const preset of THEME_PRESETS) {
      for (const brand of BRANDS) {
        for (const dark of [false, true]) {
          const tokens = resolveModeTokens({ ...DEFAULT_THEME_CONFIG, preset: preset.id, brand }, dark);
          const where = `${preset.id} ${brand} ${dark ? 'dark' : 'light'}`;
          for (const surface of [tokens.background, tokens.card, tokens.aiSoft]) {
            expect(contrast(tokens.primary, surface, tokens.background), where).toBeGreaterThanOrEqual(4.5);
          }
          expect(contrast(tokens.primaryForeground, tokens.primary), where).toBeGreaterThanOrEqual(4.5);
          expect(contrast(tokens.primaryForeground, tokens.primaryHover), where).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});

describe('Marketing colour', () => {
  it('can be read in every theme, and stays blue in Arc Studio', () => {
    for (const preset of THEME_PRESETS) {
      for (const brand of [null, ...BRANDS]) {
        for (const dark of [false, true]) {
          const config = { ...DEFAULT_THEME_CONFIG, preset: preset.id, brand };
          const tokens = resolveThemeTokens(config, dark);
          const { card } = resolveModeTokens(config, dark);
          const where = `${preset.id} ${brand} ${dark ? 'dark' : 'light'}`;
          expect(contrast(tokens['--brand-foreground'], tokens['--brand']), where).toBeGreaterThanOrEqual(4.5);
          expect(contrast(tokens['--brand-text'], card, resolveModeTokens(config, dark).background), where).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
    expect(resolveThemeTokens({ ...DEFAULT_THEME_CONFIG, preset: 'arc', brand: null }, false)['--brand']).toMatch(/ 263\)$/);
  });
});

describe('Theme CSS', () => {
  it('has no hex colours or !important, in every theme and finish', () => {
    expect(THEME_PRESETS.length).toBe(8);
    for (const preset of THEME_PRESETS) {
      for (const material of MATERIAL_OPTIONS) {
        const css = generateThemeCss({ ...DEFAULT_THEME_CONFIG, preset: preset.id, material: material.value, brand: '#ea580c' });
        expect(css).not.toContain('!important');
        expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
        expect(css).not.toContain('undefined');
        for (const part of [':root, .light {', '.dark {', '--spacing:', '[data-slot="button"]']) expect(css).toContain(part);
      }
    }
  });

  it('puts the glass background on body, where the page colour of an app is', () => {
    const css = generateThemeCss({ ...DEFAULT_THEME_CONFIG, preset: 'glass' });
    expect(css).toMatch(/\nbody \{\n {2}background-color: var\(--background\);\n {2}background-image:/);
    expect(css).toContain('prefers-reduced-transparency: reduce');
  });

  it('says how to install a font that is not on every computer', () => {
    expect(generateThemeCss(DEFAULT_THEME_CONFIG)).toContain('npm install @fontsource-variable/hanken-grotesk');
    expect(generateThemeCss({ ...DEFAULT_THEME_CONFIG, fontStyle: 'serif' })).not.toContain('npm install');
  });

  it('ignores saved choices it does not know', () => {
    expect(readConfig({ preset: 'gone', brand: 'red', radius: '9rem', aiMode: AI_MODE_OPTIONS[1].value })).toEqual({
      ...DEFAULT_THEME_CONFIG,
      aiMode: AI_MODE_OPTIONS[1].value,
    });
    expect(readConfig({ preset: 'cinema' }).radius).toBe('0.375rem');
  });
});

describe('ThemesPage', () => {
  let fixture: ComponentFixture<ThemesPage>;
  let el: HTMLElement;
  let customizer: ThemeCustomizerService;
  const root = document.documentElement;
  const canvas = () => el.querySelector<HTMLElement>('[data-testid="theme-preview-canvas"]')!;

  const open = async () => {
    fixture = TestBed.createComponent(ThemesPage);
    el = fixture.nativeElement as HTMLElement;
    customizer = TestBed.inject(ThemeCustomizerService);
    await fixture.whenStable();
  };
  const press = async (group: string, text: string) => {
    const button = [...el.querySelectorAll<HTMLButtonElement>(`[aria-label="${group}"] button`)].find((b) => b.textContent?.includes(text));
    expect(button, `${group}: ${text}`).toBeTruthy();
    button!.click();
    await fixture.whenStable();
  };
  const type = async (text: string, leave = false) => {
    const field = el.querySelector<HTMLInputElement>('#brand-colour')!;
    field.value = text;
    field.dispatchEvent(new Event('input'));
    if (leave) field.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  const note = () => el.querySelector('#brand-colour-note')!.textContent!;

  beforeEach(async () => {
    localStorage.clear();
    await open();
  });
  afterEach(async () => {
    customizer.reset();
    await fixture.whenStable();
    history.replaceState(null, '', '/');
    localStorage.clear();
  });

  it('has no mode of its own in a page the server prepares, so a refresh does not flash', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    await open();
    expect(canvas().classList.contains('light')).toBe(false);
    expect(canvas().classList.contains('dark')).toBe(false);
    expect(canvas().style.getPropertyValue('--background')).toBe('');
    expect(canvas().style.getPropertyValue('--arc-btn-radius')).toBe('0.5rem');
    expect(el.querySelector('[aria-label="Mode of the preview"] [aria-checked="true"]')).toBeNull();
  });

  it('puts a typed brand colour in the preview and the CSS', async () => {
    await type('#4f46e5');
    const primary = canvas().style.getPropertyValue('--primary');
    expect(toHex(primary)).toBe('#4f46e5');
    expect(customizer.generatedCss()).toContain(`--primary: ${primary};`);
    expect(note()).toContain('exact colour in light mode');
  });

  it('waits for a whole colour, and says how to fix a wrong one', async () => {
    await type('#abc');
    expect(customizer.config().brand).toBeNull();
    await type('#abc', true);
    expect(customizer.config().brand).toBe('#aabbcc');
    await type('blue', true);
    expect(note()).toContain('Use a hex colour');
    expect(el.querySelector('#brand-colour')!.getAttribute('aria-invalid')).toBe('true');
    expect(customizer.config().brand).toBe('#aabbcc');
    await type('', true);
    expect(customizer.config().brand).toBeNull();
  });

  it('warns when the colour looks like the red of Delete', async () => {
    await type('#dc2626');
    expect(note()).toContain('Delete');
  });

  it('starts with Arc Studio, first in the list, and has the glass theme last', async () => {
    await press('Settings', 'Themes');
    const themes = [...el.querySelectorAll<HTMLButtonElement>('[aria-label="Ready themes"] button')];
    expect(themes[0].textContent).toContain('Arc Studio');
    expect(themes.map((theme) => theme.getAttribute('aria-pressed'))).toEqual(['true', ...Array(7).fill('false')]);
    expect(themes.at(-1)!.textContent).toContain('Soft Glass');
  });

  it('keeps the brand colour when another theme is chosen, until it is removed', async () => {
    await type('#4f46e5');
    await press('Settings', 'Themes');
    await press('Ready themes', 'Midnight Green');
    expect(canvas().dataset['arcSystem']).toBe('midnight');
    expect(canvas().classList.contains('dark')).toBe(true);
    expect(canvas().style.getPropertyValue('--arc-btn-radius')).toBe('9999px');
    expect(customizer.config().brand).toBe('#4f46e5');
    [...el.querySelectorAll<HTMLButtonElement>('aside button')].find((b) => b.textContent?.includes("Use the theme's colour"))!.click();
    await fixture.whenStable();
    expect(canvas().style.getPropertyValue('--primary')).toBe('oklch(0.785 0.195 148)');
  });

  it('changes corners, font, details and direction', async () => {
    await press('Corners', '16px');
    await press('Font', 'Mono');
    await press('Settings', 'Details');
    await press('Finish', 'Glass');
    await press('Spacing', 'Airy');
    await press('Buttons', 'Pill');
    await press('Direction of the preview', 'Right to left');
    expect(canvas().style.getPropertyValue('--radius')).toBe('1rem');
    expect(canvas().style.getPropertyValue('--arc-font')).toContain('JetBrains Mono');
    expect(canvas().dataset['arcMaterial']).toBe('glass');
    expect(canvas().style.getPropertyValue('--spacing')).toBe('0.27rem');
    expect(canvas().getAttribute('dir')).toBe('rtl');
    await press('View', 'CSS');
    expect(el.querySelector('app-code-block')).toBeTruthy();
    expect(canvas()).toBeNull();
  });

  it('brings the choices back on the next visit', async () => {
    await type('#15803d');
    await press('Corners', '6px');
    TestBed.resetTestingModule();
    await open();
    expect(customizer.config()).toEqual({ ...DEFAULT_THEME_CONFIG, brand: '#15803d', radius: '0.375rem' });
  });

  it('opens a shared link, and takes it out of the address', async () => {
    customizer.selectPreset('cinema');
    customizer.update({ brand: '#15803d', fontStyle: 'serif' });
    const config = customizer.config();
    const url = new URL(customizer.shareUrl());
    expect(url.search).toBe('?theme=cinema&brand=15803d&font=serif&mode=dark');
    customizer.reset();
    await fixture.whenStable();

    TestBed.resetTestingModule();
    history.replaceState(null, '', url.pathname + url.search);
    await open();
    expect(customizer.config()).toEqual(config);
    expect(canvas().classList.contains('dark')).toBe(true);
    expect(TestBed.inject(Location).path()).toBe('/themes');
  });

  it('uses the theme and its mode on the website, and puts both back', async () => {
    const theme = TestBed.inject(ThemeService);
    theme.setMode('light');
    customizer.selectPreset('midnight');
    customizer.setAppliedToSite(true);
    await fixture.whenStable();
    expect(root.dataset['arcSystem']).toBe('midnight');
    expect(theme.mode()).toBe('dark');
    expect(document.getElementById('arc-site-theme')!.textContent).toContain('--arc-btn-radius: 9999px');
    // What the script in index.html reads.
    expect(JSON.parse(localStorage.getItem('arc-ng-site-theme')!)).toMatchObject({ system: 'midnight', material: 'flat' });

    customizer.reset();
    await fixture.whenStable();
    expect(root.dataset['arcSystem']).toBeUndefined();
    expect(document.getElementById('arc-site-theme')).toBeNull();
    expect(localStorage.getItem('arc-ng-site-theme')).toBeNull();
    expect(theme.mode()).toBe('light');
  });
});
