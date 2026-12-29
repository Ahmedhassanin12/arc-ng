import { OverlayContainer } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { HlmAlertDialogImports } from './helm/alert-dialog/src/index';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertDialogImports],
  template: `
    <hlm-alert-dialog [disableClose]="busy()">
      <button type="button" hlmAlertDialogTrigger>Delete</button>
      <hlm-alert-dialog-content *hlmAlertDialogPortal="let ctx">
        <hlm-alert-dialog-header>
          <h2 hlmAlertDialogTitle>Delete this?</h2>
          <p hlmAlertDialogDescription>You cannot undo this.</p>
        </hlm-alert-dialog-header>
        <hlm-alert-dialog-footer>
          <button type="button" hlmAlertDialogCancel>Keep</button>
          <button type="button" (click)="ctx.close()">Delete it</button>
        </hlm-alert-dialog-footer>
      </hlm-alert-dialog-content>
    </hlm-alert-dialog>
  `,
})
class Confirm {
  readonly busy = signal(false);
}

describe('alert dialog', () => {
  afterEach(() => document.body.replaceChildren());

  async function open() {
    const fixture = TestBed.createComponent(Confirm);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button').click();
    await settle(fixture);
    const overlays = TestBed.inject(OverlayContainer).getContainerElement();
    const dialog = () => overlays.querySelector<HTMLElement>('[role=alertdialog]');
    const escape = async () => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
      await settle(fixture);
    };
    return { fixture, overlays, dialog, escape };
  }

  async function settle(fixture: { whenStable(): Promise<unknown> }) {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    await fixture.whenStable();
  }

  it('is announced as an alert, with its title and text', async () => {
    const { dialog, overlays } = await open();
    const box = dialog()!;
    const named = overlays.querySelector(`#${box.getAttribute('aria-labelledby')}`);
    const described = overlays.querySelector(`#${box.getAttribute('aria-describedby')}`);
    expect(named?.textContent?.trim()).toBe('Delete this?');
    expect(described?.textContent?.trim()).toBe('You cannot undo this.');
  });

  // jsdom has no layout, so the focus on opening is checked in a browser instead.
  it('closes from Cancel, the first button', async () => {
    const { fixture, overlays, dialog } = await open();
    const first = overlays.querySelector<HTMLButtonElement>('[role=alertdialog] button')!;
    expect(first.textContent?.trim()).toBe('Keep');
    first.click();
    await settle(fixture);
    expect(dialog()).toBeNull();
  });

  it('stays open on a press outside, and closes on Escape', async () => {
    const { fixture, overlays, dialog, escape } = await open();
    overlays.querySelector<HTMLElement>('.cdk-overlay-backdrop, [data-slot=dialog-overlay]')?.click();
    document.body.click();
    await settle(fixture);
    expect(dialog()).not.toBeNull();
    await escape();
    expect(dialog()).toBeNull();
  });

  it('cannot be closed while the work runs', async () => {
    const { fixture, dialog, escape } = await open();
    fixture.componentInstance.busy.set(true);
    await settle(fixture);
    await escape();
    expect(dialog()).not.toBeNull();
  });
});
