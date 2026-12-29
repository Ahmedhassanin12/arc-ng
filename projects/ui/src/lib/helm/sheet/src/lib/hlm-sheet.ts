import { ChangeDetectionStrategy, Component, effect, forwardRef } from '@angular/core';
import { BrnDialog, provideBrnDialogDefaultOptions } from '@spartan-ng/brain/dialog';
import { BrnSheet } from '@spartan-ng/brain/sheet';
import { HlmSheetOverlay } from './hlm-sheet-overlay';

/** A panel that slides in from an edge: `side` is `left`, `right`, `top` or `bottom`. */
@Component({
  selector: 'hlm-sheet',
  exportAs: 'hlmSheet',
  imports: [HlmSheetOverlay],
  providers: [
    {
      provide: BrnDialog,
      useExisting: forwardRef(() => BrnSheet),
    },
    {
      provide: BrnSheet,
      useExisting: forwardRef(() => HlmSheet),
    },
    provideBrnDialogDefaultOptions({
      // add custom options here
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hlm-sheet-overlay />
    <ng-content />
  `,
})
export class HlmSheet extends BrnSheet {
  constructor() {
    super();
    // Spartan reads `disableClose` only as the sheet opens. It can be set while it is open, so pass it on.
    effect(() => {
      const open = this['_dialogRef']();
      if (open) open['initialOptions'].disableClose = this.disableClose();
    });
  }
}
