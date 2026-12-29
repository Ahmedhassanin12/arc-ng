import { ChangeDetectionStrategy, Component, effect, forwardRef } from '@angular/core';
import { BrnAlertDialog } from '@spartan-ng/brain/alert-dialog';
import { BrnDialog, provideBrnDialogDefaultOptions } from '@spartan-ng/brain/dialog';
import { HlmDialogOverlay } from '@arc-ng/ui/dialog';

/**
 * Asks before something that cannot be undone. Screen readers announce it as an alert, the focus
 * starts on the first button (put Cancel first), and a press outside does not close it. Escape does,
 * unless `disableClose` is set while the work runs.
 *
 * @example
 * <hlm-alert-dialog>
 *   <button hlmBtn variant="destructive" type="button" hlmAlertDialogTrigger>Delete project</button>
 *   <hlm-alert-dialog-content *hlmAlertDialogPortal="let ctx">
 *     <hlm-alert-dialog-header>
 *       <h2 hlmAlertDialogTitle>Delete this project?</h2>
 *       <p hlmAlertDialogDescription>You cannot undo this.</p>
 *     </hlm-alert-dialog-header>
 *     <hlm-alert-dialog-footer>
 *       <button hlmBtn variant="outline" type="button" hlmAlertDialogCancel>Keep project</button>
 *       <button hlmBtn variant="destructive-soft" type="button" (click)="ctx.close()">Delete project</button>
 *     </hlm-alert-dialog-footer>
 *   </hlm-alert-dialog-content>
 * </hlm-alert-dialog>
 */
@Component({
  selector: 'hlm-alert-dialog',
  exportAs: 'hlmAlertDialog',
  imports: [HlmDialogOverlay],
  providers: [
    { provide: BrnDialog, useExisting: forwardRef(() => HlmAlertDialog) },
    provideBrnDialogDefaultOptions({ role: 'alertdialog', closeOnOutsidePointerEvents: false }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hlm-dialog-overlay />
    <ng-content />
  `,
})
export class HlmAlertDialog extends BrnAlertDialog {
  constructor() {
    super();
    // Spartan reads `disableClose` only as the dialog opens. It is set while the work runs, so pass it on.
    effect(() => {
      const open = this['_dialogRef']();
      if (open) open['initialOptions'].disableClose = this.disableClose();
    });
  }
}
