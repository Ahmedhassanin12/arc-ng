import { OverlayContainer } from '@angular/cdk/overlay';
import { ViewportScroller } from '@angular/common';
import { ApplicationInitStatus, ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appConfig } from './app.config';
import { loadExamples, loadItemDetail } from './generated/site/loaders';
import { PreviewPage } from './pages/preview';
import { ComponentExample } from './shared/component-example';
import { openScreen } from './shared/template-screens';

@Component({ selector: 'app-sample', changeDetection: ChangeDetectionStrategy.OnPush, template: 'Sample' })
class Sample {}

const example = { id: 'sample', title: 'Sample', text: '', group: 'Variants', component: Sample, code: 'const a = 1;', needs: ['npx arc-ng add label'] } as const;

describe('Links to a heading', () => {
  it('stop below the sticky bars, which are taller on small screens', async () => {
    let wide = true;
    vi.stubGlobal('matchMedia', () => ({ matches: wide, addEventListener: () => undefined }));
    TestBed.configureTestingModule({ providers: [...appConfig.providers] });
    const setOffset = vi.spyOn(TestBed.inject(ViewportScroller), 'setOffset');
    await TestBed.inject(ApplicationInitStatus).donePromise;
    const offset = setOffset.mock.lastCall?.[0] as (() => [number, number]) | undefined;
    // The initializer can run before the spy is there, so read what the scroller kept.
    const current = offset ?? (TestBed.inject(ViewportScroller) as unknown as { offset: () => [number, number] }).offset;
    expect(current()).toEqual([0, 80]);
    wide = false;
    expect(current()).toEqual([0, 128]);
    vi.unstubAllGlobals();
  });
});

describe('An example', () => {
  it('gives its theme to the menus it opens, and takes it back afterwards', async () => {
    const fixture = TestBed.createComponent(ComponentExample);
    fixture.componentRef.setInput('example', example);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const overlays = TestBed.inject(OverlayContainer).getContainerElement();
    el.querySelector<HTMLButtonElement>('[title="Dark mode"]')!.click();
    await fixture.whenStable();

    el.querySelector('.site-preview')!.dispatchEvent(new Event('pointerenter'));
    expect(overlays.classList.contains('dark')).toBe(true);

    const menu = overlays.appendChild(document.createElement('div'));
    document.body.dispatchEvent(new Event('pointerover', { bubbles: true }));
    expect(overlays.classList.contains('dark')).toBe(true);
    menu.remove();
    document.body.dispatchEvent(new Event('pointerover', { bubbles: true }));
    expect(overlays.classList.contains('dark')).toBe(false);
    el.remove();
  });

  it('names what else its code needs', async () => {
    const fixture = TestBed.createComponent(ComponentExample);
    fixture.componentRef.setInput('example', example);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('[aria-expanded]')!.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('Also needs npx arc-ng add label.');
  });

  it('knows its needs from its imports', async () => {
    expect((await loadItemDetail('dialog'))?.usageNeeds).toEqual(['npx arc-ng add input label']);
    expect((await loadExamples('auth-screens')).flatMap((item) => item.needs)).toEqual([]);
    // Also another block that the example uses.
    expect((await loadExamples('message-list')).flatMap((item) => item.needs)).toEqual(['npx arc-ng add prompt-input']);
  });
});

describe('A preview', () => {
  it('says so when nothing has that name', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PreviewPage);
    fixture.componentRef.setInput('name', 'nope');
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('This page does not exist');
  });
});

describe('Choosing screens of a template', () => {
  afterEach(() => vi.useRealTimers());

  it('opens only the last one when the app was still loading', () => {
    vi.useFakeTimers();
    const page = document.implementation.createHTMLDocument();
    const frame = { contentDocument: page } as unknown as HTMLIFrameElement;
    openScreen(frame, 'Deals');
    openScreen(frame, 'Pipeline');
    page.body.innerHTML = '<nav aria-label="Sidebar navigation"><button><span>Deals</span></button><button><span>Pipeline</span></button></nav>';
    const pressed: string[] = [];
    for (const button of page.querySelectorAll('button')) button.addEventListener('click', () => pressed.push(button.textContent ?? ''));
    vi.advanceTimersByTime(300);
    expect(new Set(pressed)).toEqual(new Set(['Pipeline']));
  });
});
