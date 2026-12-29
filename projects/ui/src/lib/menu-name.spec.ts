import { OverlayContainer } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { HlmDropdownMenuImports } from './helm/dropdown-menu/src/index';
import { HlmTabsImports } from './helm/tabs/src/index';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDropdownMenuImports],
  template: `
    <button type="button" [hlmDropdownMenuTrigger]="plain">Actions</button>
    <button type="button" id="own" [hlmDropdownMenuTrigger]="named">Account</button>
    <ng-template #plain>
      <hlm-dropdown-menu><button hlmDropdownMenuItem type="button">Rename</button></hlm-dropdown-menu>
    </ng-template>
    <ng-template #named>
      <hlm-dropdown-menu aria-label="Your account"><button hlmDropdownMenuItem type="button">Sign out</button></hlm-dropdown-menu>
    </ng-template>
  `,
})
class Menus {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports],
  template: `
    <hlm-tabs tab="one">
      <hlm-tabs-list><button hlmTabsTrigger="one">One</button></hlm-tabs-list>
      <div hlmTabsContent="one">First</div>
    </hlm-tabs>
  `,
})
class Tabs {}

async function openMenu(index: number) {
  const fixture = TestBed.createComponent(Menus);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const button = fixture.nativeElement.querySelectorAll('button')[index] as HTMLButtonElement;
  button.click();
  await fixture.whenStable();
  const menu = TestBed.inject(OverlayContainer).getContainerElement().querySelector<HTMLElement>('[role=menu]')!;
  return { button, menu };
}

describe('names and focus', () => {
  afterEach(() => document.body.replaceChildren());

  it('names a menu after its button', async () => {
    const { button, menu } = await openMenu(0);
    expect(button.id).not.toBe('');
    expect(menu.getAttribute('aria-labelledby')).toBe(button.id);
  });

  it('keeps a name of your own', async () => {
    const { button, menu } = await openMenu(1);
    expect(button.id).toBe('own');
    expect(menu.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('limits the height of a menu so a long one scrolls', async () => {
    const { menu } = await openMenu(0);
    expect(menu.className).toContain('max-h-[clamp(10rem,calc(50dvh-2rem),24rem)]');
  });

  it('shows where the focus is on a tab panel', async () => {
    const fixture = TestBed.createComponent(Tabs);
    await fixture.whenStable();
    const panel = fixture.nativeElement.querySelector('[role=tabpanel]') as HTMLElement;
    expect(panel.className).toContain('focus-visible:outline-ring');
  });
});
