import { OverlayContainer } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HlmDropdownMenuImports, menuPositions } from './helm/dropdown-menu/src/index';
import { HlmPopoverImports, HlmPopoverOverlay } from './helm/popover/src/index';

const places = (positions: readonly { originX: string; originY: string; overlayX: string; overlayY: string }[]) =>
  positions.map((p) => `${p.originX} ${p.originY} - ${p.overlayX} ${p.overlayY}`);

describe('menuPositions', () => {
  it('tries the other side first, then the other edge of the button', () => {
    expect(places(menuPositions('start', 'bottom'))).toEqual([
      'start bottom - start top',
      'start top - start bottom',
      'end bottom - end top',
      'end top - end bottom',
      'center bottom - center top',
      'center top - center bottom',
    ]);
    expect(places(menuPositions('start', 'right'))).toEqual([
      'end top - start top',
      'start top - end top',
      'end bottom - start bottom',
      'start bottom - end bottom',
    ]);
  });

  it('gives a centred menu both edges to fall back to', () => {
    expect(new Set(menuPositions('center', 'bottom').map((p) => p.originX))).toEqual(new Set(['center', 'start', 'end']));
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDropdownMenuImports, HlmPopoverImports],
  template: `
    <div class="scroller"><button id="menu" type="button" [hlmDropdownMenuTrigger]="menu">Menu</button></div>
    <ng-template #menu>
      <hlm-dropdown-menu>
        <button hlmDropdownMenuItem type="button">Edit</button>
        <button hlmDropdownMenuItem type="button" [hlmDropdownMenuSubTrigger]="sub">Move to</button>
      </hlm-dropdown-menu>
    </ng-template>
    <ng-template #sub>
      <hlm-dropdown-menu-sub><button hlmDropdownMenuItem type="button">Archive</button></hlm-dropdown-menu-sub>
    </ng-template>
    <hlm-popover #popover>
      <button hlmPopoverTrigger id="named" type="button">Info</button>
      <hlm-popover-content *hlmPopoverPortal><h3 hlmPopoverTitle>Dimensions</h3></hlm-popover-content>
    </hlm-popover>
    <hlm-popover align="end"><button hlmPopoverTrigger type="button">Info</button></hlm-popover>
  `,
})
class Host {}

describe('open menus and popovers', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('moves an open menu to where there is room when any part of the page scrolls', async () => {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const button = root.querySelector<HTMLButtonElement>('#menu')!;
    let top = 100;
    vi.spyOn(button, 'getBoundingClientRect').mockImplementation(() => new DOMRect(200, top, 80, 32));
    // A menu of 150 by 200 in a window of 1024 by 768.
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1024);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(768);
    const original = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.classList.contains('cdk-overlay-pane') ? new DOMRect(0, 0, 150, 200) : original.call(this);
    });

    button.click();
    await fixture.whenStable();
    const menu = TestBed.inject(OverlayContainer).getContainerElement().querySelector<HTMLElement>('[data-slot=dropdown-menu]')!;
    expect(menu.style.transformOrigin).toBe('left top');

    top = 700;
    root.querySelector('.scroller')!.dispatchEvent(new Event('scroll'));
    expect(menu.style.transformOrigin).toBe('left bottom');

    top = 100;
    root.querySelector('.scroller')!.dispatchEvent(new Event('scroll'));
    expect(menu.style.transformOrigin).toBe('left top');
    vi.restoreAllMocks();
    fixture.nativeElement.remove();
  });

  it('opens a submenu beside its item, not over the next ones', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('#menu').click();
    await fixture.whenStable();
    const overlays = TestBed.inject(OverlayContainer).getContainerElement();
    overlays.querySelector<HTMLElement>('[data-slot=dropdown-menu-sub-trigger]')!.click();
    await fixture.whenStable();
    expect(overlays.querySelector('[data-slot=dropdown-menu-sub]')!.getAttribute('data-side')).toMatch(/right|left/);
  });

  it('names a popover after its title', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('#named').click();
    await fixture.whenStable();
    const popover = TestBed.inject(OverlayContainer).getContainerElement().querySelector('[role=dialog]')!;
    const name = popover.querySelector('h3')!;
    expect(name.id).not.toBe('');
    expect(popover.getAttribute('aria-labelledby')).toBe(name.id);
  });

  it('lines a centred popover up with an edge when the middle does not fit', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const popovers = fixture.debugElement
      .queryAll((element) => element.name === 'hlm-popover')
      .map((element) => element.injector.get(HlmPopoverOverlay) as unknown as { getAttachPositions(): { originX: string }[] });
    expect(popovers.map((popover) => [...new Set(popover.getAttachPositions().map((p) => p.originX))])).toEqual([
      ['center', 'end', 'start'],
      ['end', 'start'],
    ]);
  });
});
