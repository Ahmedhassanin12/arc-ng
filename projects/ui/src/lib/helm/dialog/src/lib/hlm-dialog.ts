import { ChangeDetectionStrategy, Component, effect, forwardRef } from '@angular/core';
import { BrnDialog, provideBrnDialogDefaultOptions } from '@spartan-ng/brain/dialog';
import { HlmDialogOverlay } from './hlm-dialog-overlay';

@Component({
  selector: 'hlm-dialog',
  exportAs: 'hlmDialog',
  imports: [HlmDialogOverlay],
  providers: [
    {
      provide: BrnDialog,
      useExisting: forwardRef(() => HlmDialog),
    },
    provideBrnDialogDefaultOptions({
      // add custom options here
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hlm-dialog-overlay />
    <ng-content />
  `,
})
export class HlmDialog extends BrnDialog {
  constructor() {
    super();
    // Spartan reads `disableClose` only as the dialog opens. It can be set while it is open, so pass it on.
    effect(() => {
      const open = this['_dialogRef']();
      if (open) open['initialOptions'].disableClose = this.disableClose();
    });
  }
}
