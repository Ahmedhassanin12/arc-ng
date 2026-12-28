import { OverlayContainer } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { HlmDropdownMenuImports } from './helm/dropdown-menu/src/index';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDropdownMenuImports],
  template: `
    <button type="button" [hlmDropdownMenuTrigger]="menu">Actions</button>
    <ng-template #menu>
      <hlm-dropdown-menu>
        <button hlmDropdownMenuItem type="button" [disabled]="locked()" (click)="did('click')" (triggered)="did('triggered')">Rename</button>
        <button hlmDropdownMenuItem type="button" disabled (click)="did('click')" (triggered)="did('triggered')">Copy</button>
        <button hlmDropdownMenuCheckbox type="button" disabled (click)="did('click')" (triggered)="did('triggered')">Pin</button>
        <button hlmDropdownMenuRadio type="button" disabled (click)="did('click')" (triggered)="did('triggered')">Large</button>
        <a hlmDropdownMenuItem href="#gone" disabled (click)="did('click')" (triggered)="did('triggered')">Open</a>
        <button hlmDropdownMenuItem type="button" disabled [hlmDropdownMenuSubTrigger]="more">More</button>
        <button hlmDropdownMenuItem type="button">Share</button>
      </hlm-dropdown-menu>
    </ng-template>
    <ng-template #more>
      <hlm-dropdown-menu-sub><button hlmDropdownMenuItem type="button">Print</button></hlm-dropdown-menu-sub>
    </ng-template>
  `,
})
class Menu {
  readonly locked = signal(true);
  readonly done: string[] = [];
  did(what: string): void {
    this.done.push(what);
  }
}

const KEYS = { ArrowDown: 40, ArrowUp: 38, ArrowRight: 39, Enter: 13, ' ': 32 } as const;

async function open() {
  const fixture = TestBed.createComponent(Menu);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const overlays = TestBed.inject(OverlayContainer).getContainerElement();
  const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
  const press = async (key: keyof typeof KEYS) => {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, keyCode: KEYS[key], bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  button.focus();
  await press('ArrowDown');
  return {
    fixture,
    menu: fixture.componentInstance,
    press,
    focused: () => document.activeElement!.textContent!.trim(),
    items: () => Array.from(overlays.querySelectorAll<HTMLElement>('[role^=menuitem]')),
  };
}

describe('disabled items of a menu', () => {
  afterEach(() => document.body.replaceChildren());

  it('can be reached with the keyboard, so the menu works when the first item is disabled', async () => {
    const { press, focused, items } = await open();
    const seen = [focused()];
    for (let i = 1; i < items().length; i++) {
      await press('ArrowDown');
      seen.push(focused());
    }
    expect(seen).toEqual(['Rename', 'Copy', 'Pin', 'Large', 'Open', 'More', 'Share']);
    expect(items()[0].getAttribute('aria-disabled')).toBe('true');
  });

  it('do nothing when they are pressed', async () => {
    const { menu, press, items } = await open();
    for (const item of items().slice(0, 6)) {
      item.focus();
      await press('Enter');
      await press(' ');
      const click = new MouseEvent('click', { bubbles: true, cancelable: true });
      item.dispatchEvent(click);
      expect(click.defaultPrevented).toBe(true);
    }
    expect(menu.done).toEqual([]);
    expect(items().length).toBe(7);
  });

  it('do not open their submenu', async () => {
    const { press, focused, items } = await open();
    items()[5].focus();
    await press('ArrowRight');
    expect(focused()).toBe('More');
    expect(items().length).toBe(7);
  });

  it('work again when they are enabled', async () => {
    const { fixture, menu, items } = await open();
    menu.locked.set(false);
    await fixture.whenStable();
    expect(items()[0].hasAttribute('aria-disabled')).toBe(false);
    items()[0].click();
    expect(menu.done).toEqual(['triggered', 'click']);
  });
});
