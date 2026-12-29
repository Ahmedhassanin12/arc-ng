import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it } from 'vitest';
import { HlmSheetImports } from './helm/sheet/src/index';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSheetImports],
  template: `
    <hlm-sheet [disableClose]="busy()">
      <button type="button" hlmSheetTrigger>Archive</button>
      <hlm-sheet-content *hlmSheetPortal="let ctx">
        <h2 hlmSheetTitle>Archive this?</h2>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
class Saving {
  readonly busy = signal(false);
}

afterEach(() => document.body.replaceChildren());

it('can be held open while the work runs, scrolls when long, and closes after', async () => {
  const fixture = TestBed.createComponent(Saving);
  document.body.append(fixture.nativeElement);
  const settle = async () => {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    await fixture.whenStable();
  };
  await settle();
  fixture.nativeElement.querySelector('button').click();
  await settle();
  const overlays = TestBed.inject(OverlayContainer).getContainerElement();
  const open = () => overlays.querySelector('[role=dialog]') !== null;
  const escape = async () => {
    overlays.querySelector('[role=dialog]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
    await settle();
  };

  // Long content has to stay reachable.
  expect(overlays.querySelector('[data-slot=sheet-content]')!.className).toContain('overflow-y-auto');

  fixture.componentInstance.busy.set(true);
  await settle();
  await escape();
  expect(open()).toBe(true);

  fixture.componentInstance.busy.set(false);
  await settle();
  await escape();
  expect(open()).toBe(false);
});
