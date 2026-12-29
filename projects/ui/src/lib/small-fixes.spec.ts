import { OverlayContainer } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { HlmButtonImports } from './helm/button/src/index';
import { HlmDropdownMenuImports } from './helm/dropdown-menu/src/index';
import { HlmTabsImports } from './helm/tabs/src/index';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  template: `<a hlmBtn href="#billing" [disabled]="off()" [loading]="busy()">Billing</a>`,
})
class Link {
  readonly off = signal(true);
  readonly busy = signal(false);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDropdownMenuImports],
  template: `
    <button type="button" [hlmDropdownMenuTrigger]="menu">Sort</button>
    <ng-template #menu>
      <hlm-dropdown-menu><button hlmDropdownMenuRadio inset type="button">Name</button></hlm-dropdown-menu>
    </ng-template>
  `,
})
class Radio {}

describe('small fixes', () => {
  afterEach(() => document.body.replaceChildren());

  it('tells screen readers that a disabled link is disabled', async () => {
    const fixture = TestBed.createComponent(Link);
    await fixture.whenStable();
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    const state = fixture.componentInstance;
    expect(link.getAttribute('aria-disabled')).toBe('true');

    state.busy.set(true);
    state.off.set(false);
    await fixture.whenStable();
    expect(link.getAttribute('aria-disabled')).toBe('true');

    state.busy.set(false);
    await fixture.whenStable();
    expect(link.hasAttribute('aria-disabled')).toBe(false);
  });

  it('indents a radio item like the other items', async () => {
    const fixture = TestBed.createComponent(Radio);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();
    const item = TestBed.inject(OverlayContainer).getContainerElement().querySelector('[role=menuitemradio]')!;
    expect(item.hasAttribute('data-inset')).toBe(true);
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports],
  template: `
    <hlm-tabs tab="one">
      <hlm-paginated-tabs-list aria-label="Project">
        <button hlmTabsTrigger="one" type="button">One</button>
        <button hlmTabsTrigger="two" type="button">Two</button>
      </hlm-paginated-tabs-list>
      <p hlmTabsContent="one">First</p>
      <p hlmTabsContent="two">Second</p>
    </hlm-tabs>
  `,
})
class ManyTabs {}

describe('scrolling tab list', () => {
  afterEach(() => document.body.replaceChildren());

  async function render() {
    const fixture = TestBed.createComponent(ManyTabs);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('shows no arrow while every tab fits', async () => {
    const { host } = await render();
    for (const arrow of host.querySelectorAll('[data-pagination]')) expect(arrow.className).toContain('invisible');
  });

  it('shows an arrow only on the side with more tabs', async () => {
    const { fixture, host } = await render();
    const box = host.querySelector('hlm-paginated-tabs-list > div') as HTMLElement;
    Object.defineProperties(box, { scrollWidth: { value: 500 }, clientWidth: { value: 200 } });
    box.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(host.querySelector('[data-pagination=previous]')!.className).toContain('invisible');
    expect(host.querySelector('[data-pagination=next]')!.className).not.toContain('invisible');
  });

  it('moves between tabs with the arrow keys', async () => {
    const { fixture, host } = await render();
    const [one, two] = host.querySelectorAll<HTMLButtonElement>('[role=tab]');
    expect(host.querySelector('[role=tablist]')!.getAttribute('aria-label')).toBe('Project');
    one.focus();
    one.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 39, bubbles: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(two);
    expect(two.getAttribute('aria-selected')).toBe('true');
  });
});
