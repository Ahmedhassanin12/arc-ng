import { OverlayContainer } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { HlmDropdownMenuImports } from './helm/dropdown-menu/src/index';
import { leaveMenu } from './helm/dropdown-menu/src/lib/hlm-dropdown-menu-leave';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDropdownMenuImports],
  template: `
    <button type="button" [hlmDropdownMenuTrigger]="menu">Actions</button>
    <ng-template #menu>
      <hlm-dropdown-menu><button hlmDropdownMenuItem type="button">Rename</button></hlm-dropdown-menu>
    </ng-template>
  `,
})
class Menu {}

/** A menu that closes while `animations` run. The test browser has no animations of its own. */
function closing(animations: Promise<unknown>[]) {
  const menu = document.createElement('div');
  menu.setAttribute('data-state', 'open');
  let stateWhenAsked: string | null = null;
  menu.getAnimations = () => {
    stateWhenAsked = menu.getAttribute('data-state');
    return animations.map((finished) => ({ finished }) as unknown as Animation);
  };
  const animationComplete = vi.fn();
  leaveMenu({ target: menu, animationComplete });
  return { animationComplete, stateWhenAsked };
}

describe('a menu that closes', () => {
  it('goes at once when nothing moves, as with reduced motion', () => {
    const { animationComplete, stateWhenAsked } = closing([]);
    expect(stateWhenAsked).toBe('closed');
    expect(animationComplete).toHaveBeenCalledOnce();
  });

  it('waits for its animation, also when that is cut short', async () => {
    let cancel: (reason: Error) => void = () => {};
    const { animationComplete } = closing([new Promise((_, reject) => (cancel = reject))]);
    await Promise.resolve();
    expect(animationComplete).not.toHaveBeenCalled();
    cancel(new Error('cancelled'));
    await vi.waitFor(() => expect(animationComplete).toHaveBeenCalledOnce());
  });

  it('gives the focus back to its button', async () => {
    const fixture = TestBed.createComponent(Menu);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const overlays = TestBed.inject(OverlayContainer).getContainerElement();
    button.focus();
    button.click();
    await fixture.whenStable();
    const item = overlays.querySelector<HTMLElement>('[role=menuitem]')!;
    expect(item.closest('[data-slot=dropdown-menu]')!.getAttribute('data-state')).toBe('open');
    item.focus();
    item.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 27, key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(button);
    expect(overlays.querySelector('[role=menu]')).toBeNull();
    fixture.nativeElement.remove();
  });
});
