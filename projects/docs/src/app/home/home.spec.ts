import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { AgentSession } from './agent-session';
import { BRANDS, BrandPlayground } from './brand-playground';
import { DetailTiles } from './detail-tiles';
import { HeroBento } from './hero-bento';
import { LibraryStages } from './library-stages';
import { LiveApps } from './live-apps';
import { McpOrbit } from './mcp-orbit';
import { PRO_GROUPS } from '../shared/pro-groups';
import { findItem, itemsOf } from '../site-data';

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => undefined;
  globalThis.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never;
});

const button = (root: HTMLElement, name: string) =>
  [...root.querySelectorAll('button')].find((el) => el.textContent?.trim() === name) as HTMLButtonElement;

/** Relative luminance of "l c h", as WCAG defines it. */
function luminance(value: string): number {
  const [l, c, h] = value.split(' ').map(Number);
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const [x, y, z] = [
    l + 0.3963377774 * a + 0.2158037573 * b,
    l - 0.1055613458 * a - 0.0638541728 * b,
    l - 0.0894841775 * a - 1.291485548 * b,
  ].map((part) => part ** 3);
  const rgb = [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ].map((part) => Math.min(1, Math.max(0, part)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

describe('homepage', () => {
  afterEach(() => vi.useRealTimers());

  it('switches the theme and direction of the sample only', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(BrandPlayground);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const scene = el.querySelector('.site-scene') as HTMLElement;
    const page = document.documentElement.className;
    for (const [name, theme] of [['Dark', 'dark'], ['Light', 'light']]) {
      button(el, name).click();
      fixture.detectChanges();
      expect(scene.classList.contains(theme)).toBe(true);
    }
    button(el, 'RTL').click();
    fixture.detectChanges();
    expect(scene.getAttribute('dir')).toBe('rtl');
    expect(document.documentElement.className).toBe(page);
    expect(document.documentElement.dir).not.toBe('rtl');
  });

  it('keeps button text readable in every brand colour', () => {
    for (const brand of BRANDS) {
      for (const [primary, hover, text] of [brand.light, brand.dark]) {
        for (const fill of [primary, hover]) {
          const [low, high] = [luminance(fill), luminance(text)].sort((a, b) => a - b);
          expect((high + 0.05) / (low + 0.05), brand.name + ' ' + fill).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('has no theme of its own in a page the server prepares', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }, provideRouter([])] });
    const fixture = TestBed.createComponent(BrandPlayground);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    // "light" here would flash in a dark page until the code has loaded.
    expect(el.querySelector('.site-scene')?.className).not.toMatch(/\b(light|dark)\b/);
    expect(el.querySelector('[role=radiogroup][aria-label^="Theme"] [aria-checked=true]')).toBeNull();
  });

  it('names every Pro block once', () => {
    const shown = PRO_GROUPS.flatMap((group) => group.blocks.map((block) => block.name)).sort();
    const all = itemsOf('block').filter((block) => block.tier === 'pro').map((block) => block.name).sort();
    expect(shown).toEqual(all);
  });

  it('opens a working screen for every item of every app', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(LiveApps);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const kinds = [...el.querySelectorAll<HTMLButtonElement>('ul[aria-label="Kinds of apps"] button')];
    expect(kinds).toHaveLength(4);
    // The first list has the screens, the second the pinned things, which open one of them.
    const list = (index: number) => [...el.querySelectorAll('arc-sidebar-nav aside nav ul')[index].querySelectorAll('button')];
    const items = () => list(0);
    const seen = new Set<string>();
    for (const kind of kinds) {
      kind.click();
      fixture.detectChanges();
      expect(kinds.filter((other) => other.getAttribute('aria-pressed') === 'true')).toEqual([kind]);
      expect(items()[0].getAttribute('aria-current')).toBe('page');
      for (let i = 0; i < items().length; i++) {
        items()[i].click();
        fixture.detectChanges();
        expect(items()[i].getAttribute('aria-current')).toBe('page');
        const label = el.querySelector('#live-app [role=region]')?.getAttribute('aria-label') ?? '';
        expect(label).toContain(items()[i].querySelector('span.truncate')?.textContent?.trim());
        seen.add(label);
        if (kind.textContent?.includes('Booking')) {
          expect(el.textContent).toContain('71%');
        }
        // The sidebar and at least one block, each with a page of its own.
        const links = [...el.querySelectorAll('a[href^="/blocks/"]')];
        expect(links.length).toBeGreaterThanOrEqual(2);
        expect(links[0].getAttribute('href')).toBe('/blocks/sidebar-nav');
      }
      for (let i = 0; i < list(1).length; i++) {
        list(1)[i].click();
        fixture.detectChanges();
        // The screen it opens is marked, or the pin itself when that screen was already open.
        expect(el.querySelectorAll('arc-sidebar-nav aside [aria-current=page]')).toHaveLength(1);
        expect(seen).toContain(el.querySelector('#live-app [role=region]')?.getAttribute('aria-label'));
      }
    }
    expect(seen.size).toBe(14);
  });

  it('has working components on the stage, and a way into each part of the library', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(LibraryStages);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('2 of 3 packed');
    el.querySelectorAll<HTMLButtonElement>('hlm-checkbox button')[2].click();
    button(el, 'Save trip').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('3 of 3 packed');
    expect(button(el, 'Trip saved').getAttribute('aria-pressed')).toBe('true');
    const links = [...el.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(links).toEqual(expect.arrayContaining(['/components', '/blocks', '/templates', '/pro']));
  });

  it('switches between Components, Blocks, and Whole apps panels in place with keyboard support and preserved state', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(LibraryStages);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const tabs = [...el.querySelectorAll<HTMLButtonElement>('[role="tablist"] [role="tab"]')];
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('tabindex')).toBe('0');
    expect(tabs[1].getAttribute('tabindex')).toBe('-1');
    expect(el.querySelector('#library-panel-components')?.hasAttribute('inert')).toBe(false);
    expect(el.querySelector('#library-panel-blocks')?.hasAttribute('inert')).toBe(true);

    // Modify state in Components, then switch away and back to ensure state persists.
    button(el, 'Save trip').click();
    fixture.detectChanges();
    expect(button(el, 'Trip saved').getAttribute('aria-pressed')).toBe('true');

    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('tabindex')).toBe('0');
    expect(el.querySelector('#library-panel-blocks')?.hasAttribute('inert')).toBe(false);
    expect(el.querySelector('#library-panel-components')?.hasAttribute('inert')).toBe(true);

    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('#library-panel-templates')?.hasAttribute('inert')).toBe(false);
    expect(el.querySelectorAll('#library-panel-templates a[href^="/templates/"]').length).toBeGreaterThanOrEqual(3);

    tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(button(el, 'Trip saved').getAttribute('aria-pressed')).toBe('true');

    const links = [...el.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(links).toEqual(expect.arrayContaining(['/components', '/blocks', '/templates', '/pro']));
  });

  it('links every moving picture to a block that exists', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DetailTiles);
    await fixture.whenStable();
    const tiles = [...(fixture.nativeElement as HTMLElement).querySelectorAll('a')];
    expect(tiles).toHaveLength(5);
    for (const tile of tiles) {
      expect(findItem(tile.getAttribute('href')?.split('/').pop() ?? '')).toBeTruthy();
      expect(tile.querySelector('strong')?.closest('[aria-hidden]')).toBeNull();
    }
  });

  it('shows the CSS for the chosen brand and corners', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(BrandPlayground);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    (el.querySelectorAll('input[type=radio]')[2] as HTMLInputElement).click();
    button(el, 'Round').click();
    fixture.detectChanges();
    expect(el.querySelector('pre')?.textContent).toContain(`--primary: oklch(${BRANDS[2].light[0]})`);
    expect(el.querySelector('pre')?.textContent).toContain('--radius: 1.125rem');
    expect((el.querySelector('.site-scene') as HTMLElement).style.getPropertyValue('--radius')).toBe('1.125rem');
  });

  it('works through a request, and links to its block at the end', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AgentSession);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    vi.useFakeTimers();
    (el.querySelectorAll('input')[1] as HTMLInputElement).click();
    fixture.detectChanges();
    expect(el.textContent).toContain('get_block("pricing-picker")');
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(el.querySelector('a')?.closest('[inert]')).toBeTruthy();
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(el.getAttribute('aria-busy')).toBe('false');
    expect(el.querySelector('a')?.closest('[inert]')).toBeNull();
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/blocks/pricing-picker');
  });

  it('renders interactive HeroBento controls for CLI/MCP, orb, diff, and chart range', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HeroBento);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Angular interfaces');
    expect(el.textContent).toContain('npx arc-ng init');

    button(el, 'pnpm').click();
    button(el, 'MCP').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('claude mcp add arc-ng -- pnpm dlx -y arc-ng-mcp');

    button(el, 'Interrupt').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Paused');
    expect(button(el, 'Resume')).toBeTruthy();

    button(el, 'Technical').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('@spartan-ng/brain');

    button(el, '90d').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('194,900');

    button(el, 'MCP').click();
    expect(el.querySelector('a[href="/blocks"]')).toBeTruthy();
    expect(el.querySelector('a[href="/components"]')).toBeTruthy();
  });

  it('renders McpOrbit clients and links to the AI docs', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(McpOrbit);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Claude Code');
    expect(el.textContent).toContain('Cursor');
    expect(el.textContent).toContain('VS Code');
    expect(el.textContent).toContain('Codex');
    expect(el.querySelector('a[href="/docs/ai"]')).toBeTruthy();
  });
});
