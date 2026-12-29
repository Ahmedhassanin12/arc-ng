import { Directive } from '@angular/core';
import { BrnDialogClose } from '@spartan-ng/brain/dialog';

@Directive({
  selector: 'button[hlmAlertDialogCancel]',
  exportAs: 'hlmAlertDialogCancel',
  hostDirectives: [BrnDialogClose],
  host: { 'data-slot': 'alert-dialog-cancel' },
})
export class HlmAlertDialogCancel {}
