import { Directive } from '@angular/core';
import { BrnDialogTitle } from '@spartan-ng/brain/dialog';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmAlertDialogTitle]',
  exportAs: 'hlmAlertDialogTitle',
  hostDirectives: [BrnDialogTitle],
  host: { 'data-slot': 'alert-dialog-title' },
})
export class HlmAlertDialogTitle {
  constructor() {
    classes(() => 'leading-none font-medium');
  }
}
