import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { routes } from './app.routes';
import { ComponentPreview } from './component-preview';
import { SITE_TEMPLATES } from './generated/site/catalog';
import { loadItemDetail } from './generated/site/loaders';
import { FOOTER_GROUPS, MAIN_LINKS } from './shell/nav-links';
import { findItem, itemsOf } from './site-data';

const items = [...itemsOf('component'), ...itemsOf('block')];

// Missing in jsdom. The command list scrolls its active item into view.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => undefined;
});

describe('site content', () => {
  it.each(itemsOf('component').map((item) => item.name))('shows a live preview for %s', async (name) => {
    const fixture = TestBed.createComponent<ComponentPreview>(ComponentPreview as Type<ComponentPreview>);
    fixture.componentRef.setInput('name', name);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector(`app-${name}-demo`)?.childElementCount).toBeGreaterThan(0);
  });

  it.each(items.map((item) => item.name))('has complete documentation for %s', async (name) => {
    const detail = await loadItemDetail(name);
    expect(detail?.description).toBeTruthy();
    expect(detail?.usage).toBeTruthy();
    expect(detail?.accessibility.length).toBeGreaterThan(0);
    for (const related of detail?.related ?? []) expect(findItem(related), related).toBeTruthy();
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

  it('knows only templates built from existing blocks', () => {
    for (const block of SITE_TEMPLATES.flatMap((template) => template.blocks)) expect(findItem(block), block).toBeTruthy();
  });
});
