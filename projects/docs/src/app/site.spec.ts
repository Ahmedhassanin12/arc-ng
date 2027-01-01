import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { routes } from './app.routes';
import { ComponentPicture } from './component-picture';
import { ComponentPreview } from './component-preview';
import { Catalog } from './pages/catalog';
import { SITE_TEMPLATES } from './generated/site/catalog';
import { loadItemDetail } from './generated/site/loaders';
import { FOOTER_GROUPS, MAIN_LINKS } from './shell/nav-links';
import { findItem, itemsOf } from './site-data';

const items = [...itemsOf('component'), ...itemsOf('block')];

// Missing in jsdom. The command list scrolls its active item into view.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => undefined;
  // Missing too. Without it nothing counts as visible, so gallery pictures stay unloaded.
  globalThis.IntersectionObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
  // The template preview measures its frame.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('site content', () => {
  it.each(itemsOf('component').map((item) => item.name))('shows a live preview for %s', async (name) => {
    const fixture = TestBed.createComponent<ComponentPreview>(ComponentPreview as Type<ComponentPreview>);
    fixture.componentRef.setInput('name', name);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector(`app-${name}-demo`)?.childElementCount).toBeGreaterThan(0);
  });

  it.each(itemsOf('component').map((item) => item.name))('has a gallery picture of %s', (name) => {
    const fixture = TestBed.createComponent(ComponentPicture);
    fixture.componentRef.setInput('name', name);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).childElementCount).toBeGreaterThan(0);
  });

  it.each(items.map((item) => item.name))('has complete documentation for %s', async (name) => {
    const detail = await loadItemDetail(name);
    expect(detail?.description).toBeTruthy();
    expect(detail?.usage).toBeTruthy();
    expect(detail?.accessibility.length).toBeGreaterThan(0);
    for (const related of detail?.related ?? []) expect(findItem(related), related).toBeTruthy();
  });

  it('filters the gallery by category, price and words', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Catalog);
    fixture.componentRef.setInput('kind', 'block');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const titles = () => Array.from(el.querySelectorAll('li h2 a')).map((link) => link.textContent.trim());
    const click = (selector: string, name: string) => {
      Array.from(el.querySelectorAll<HTMLElement>(selector)).find((button) => button.textContent.trim().startsWith(name))!.click();
      fixture.detectChanges();
    };
    expect(titles().length).toBe(itemsOf('block').length);

    click('[aria-pressed]', 'AI');
    expect(titles()).toContain('Chat panel');
    click('[role=radio]', 'Free');
    expect(titles().sort()).toEqual(['Message list', 'Model picker', 'Prompt input']);

    const field = el.querySelector('input')!;
    field.value = 'nothing like this';
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(titles()).toEqual([]);
    click('button', 'Clear filters');
    expect(titles().length).toBe(itemsOf('block').length);
  });

  it('ships code only for free items', async () => {
    for (const item of items) {
      const files = (await loadItemDetail(item.name))?.files ?? [];
      expect(files.length > 0, item.name).toBe(item.tier === 'free');
    }
  });

  it('has a page behind every link in the header and footer', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
    const harness = await RouterTestingHarness.create();
    const links = [...MAIN_LINKS, ...FOOTER_GROUPS.flatMap((group) => group.links)].map((link) => link.path);
    for (const path of links.filter((link) => !link.endsWith('.txt'))) {
      await harness.navigateByUrl(path);
      expect(TestBed.inject(Router).url).toBe(path);
      expect(harness.routeNativeElement?.textContent, path).not.toContain('This page does not exist');
    }
  });

  it('opens other sites and plain files in a new tab', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
    const harness = await RouterTestingHarness.create();
    let found = 0;
    for (const path of ['/', '/docs', '/docs/ai', '/docs/foundations', '/licence', '/licensing', '/pricing', '/pro', '/showcase', '/components/button', '/blocks/data-table', '/templates/crm']) {
      await harness.navigateByUrl(path);
      harness.detectChanges();
      for (const link of (harness.fixture.nativeElement as HTMLElement).querySelectorAll('a[href]')) {
        const href = link.getAttribute('href')!;
        if (!/^https?:|\.(md|txt)$/.test(href)) continue;
        found++;
        expect(link.getAttribute('target'), `${path} ${href}`).toBe('_blank');
        expect(link.getAttribute('rel'), `${path} ${href}`).toContain('noopener');
      }
    }
    expect(found).toBeGreaterThan(20);
  });

  it('shows the footer on pages about the product only', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
    const harness = await RouterTestingHarness.create();
    const hasFooter = async (path: string) => {
      await harness.navigateByUrl(path);
      harness.detectChanges();
      return Boolean((harness.fixture.nativeElement as HTMLElement).querySelector('.site-glow-footer'));
    };
    // In turn, so that it also has to leave and come back.
    for (const path of ['/pricing', '/pro', '/changelog', '/roadmap', '/terms', '/privacy', '/refunds', '/licence', '/licensing']) {
      expect(await hasFooter(path), path).toBe(true);
    }
    for (const path of ['/docs', '/docs/foundations', '/components', '/components/button', '/blocks', '/templates', '/showcase', '/preview/crm']) {
      expect(await hasFooter(path), path).toBe(false);
    }
    expect(await hasFooter('/')).toBe(true);
  });

  it('knows only templates built from existing blocks', () => {
    for (const block of SITE_TEMPLATES.flatMap((template) => template.blocks)) expect(findItem(block), block).toBeTruthy();
  });

  it('keeps Pricing out of primary navigation while presenting Pro as early access without checkout prices', async () => {
    expect(MAIN_LINKS.some((link) => link.path === '/pricing')).toBe(false);
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
    const harness = await RouterTestingHarness.create();
    for (const path of ['/pro', '/pricing']) {
      await harness.navigateByUrl(path);
      harness.detectChanges();
      const text = harness.routeNativeElement?.textContent ?? '';
      expect(text, path).not.toMatch(/\$119|\$299|Buy Personal|Buy Team/);
      expect(text, path).toContain('Request Early Access');
    }

    await harness.navigateByUrl('/pro');
    harness.detectChanges();
    const el = harness.routeNativeElement as HTMLElement;
    const issueLink = () => el.querySelector<HTMLAnchorElement>('app-early-access a[href*="github.com"]');
    expect(issueLink()?.getAttribute('href')).toContain('template=early-access.yml');

    const problem = el.querySelector<HTMLTextAreaElement>('#ea-problem')!;
    problem.value = 'Need a filterable customer table for an Angular 22 portal';
    problem.dispatchEvent(new Event('input'));
    const firstCheckbox = el.querySelector<HTMLButtonElement>('app-early-access hlm-checkbox button')!;
    firstCheckbox.click();
    harness.detectChanges();

    const href = issueLink()?.getAttribute('href') ?? '';
    expect(href).toContain('labels=early-access');
    expect(href).toContain('Data+Table');
    expect(href).toContain('filterable+customer+table');
  });
});
