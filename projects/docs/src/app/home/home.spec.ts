import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { REGISTRY_BLOCKS } from '../generated/registry-catalog';
import { AgentSession } from './agent-session';
import { BRANDS, BrandPlayground } from './brand-playground';
import { BUILD_STEPS, BuildDemo } from './build-demo';
import { LiveScenes } from './live-scenes';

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

  it('tells the truth about what each command adds', () => {
    for (const step of BUILD_STEPS) {
      const block = REGISTRY_BLOCKS.find((entry) => entry.name === step.block);
      expect(block?.tier, step.block).toBe(step.pro ? 'pro' : 'free');
      expect(block?.dependencies.ui.filter((name) => name !== 'utils'), step.block).toHaveLength(step.components);
    }
  });

  it('switches the theme and direction of the demo only, and finds a block', async () => {
    const fixture = TestBed.createComponent(BuildDemo);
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

    const command = el.querySelector('ol button') as HTMLButtonElement;
    command.click();
    fixture.detectChanges();
    expect(command.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('[data-build="block"]')?.className).toContain('outline-primary');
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

  it.each([BuildDemo, BrandPlayground])('has no theme of its own in a page the server prepares', async (component) => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const fixture = TestBed.createComponent<unknown>(component);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    // "light" here would flash in a dark page until the code has loaded.
    expect(el.querySelector('.site-scene')?.className).not.toMatch(/\b(light|dark)\b/);
    expect(el.querySelector('[role=radiogroup][aria-label^="Theme"] [aria-checked=true]')).toBeNull();
  });

  it('shows one working block at a time, with a link to its page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(LiveScenes);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const choices = [...el.querySelectorAll<HTMLButtonElement>('ul[aria-label="Blocks to try"] button')];
    expect(choices).toHaveLength(7);
    const pressed = () => choices.filter((choice) => choice.getAttribute('aria-pressed') === 'true');
    expect(pressed()).toEqual([choices[0]]);
    choices[1].click();
    fixture.detectChanges();
    expect(pressed()).toEqual([choices[1]]);
    expect([...el.querySelectorAll('a')].at(-1)?.getAttribute('href')).toBe('/blocks/kanban-board');
    expect(el.querySelector('[role=region]')?.getAttribute('aria-label')).toBe('Kanban board');
  });

  it('shows the CSS for the chosen brand and corners', async () => {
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

  it('works through a request, and shows its block at the end', async () => {
    const fixture = TestBed.createComponent(AgentSession);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    vi.useFakeTimers();
    (el.querySelectorAll('input')[1] as HTMLInputElement).click();
    fixture.detectChanges();
    expect(el.textContent).toContain('get_block("pricing-picker")');
    expect(el.querySelector('hlm-tabs')?.getAttribute('aria-busy')).toBe('true');
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(el.querySelector('hlm-tabs')?.getAttribute('aria-busy')).toBe('false');
    vi.useRealTimers();
    await fixture.whenStable();
    expect(el.querySelector('arc-pricing-picker')).toBeTruthy();
  });
});
