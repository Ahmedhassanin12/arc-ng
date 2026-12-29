import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it } from 'vitest';
import { HlmDialogImports } from './helm/dialog/src/index';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDialogImports],
  template: `
    <hlm-dialog [disableClose]="busy()">
      <button type="button" hlmDialogTrigger>Archive</button>
      <hlm-dialog-content *hlmDialogPortal="let ctx">
        <h2 hlmDialogTitle>Archive this?</h2>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
class Saving {
  readonly busy = signal(false);
}

afterEach(() => document.body.replaceChildren());

it('can be held open while the work runs, and closed again after it', async () => {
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

  fixture.componentInstance.busy.set(true);
  await settle();
  await escape();
  expect(open()).toBe(true);

  fixture.componentInstance.busy.set(false);
  await settle();
  await escape();
  expect(open()).toBe(false);
});
