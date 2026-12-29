import { Directive } from '@angular/core';
import { BrnDialogDescription } from '@spartan-ng/brain/dialog';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmAlertDialogDescription]',
  exportAs: 'hlmAlertDialogDescription',
  hostDirectives: [BrnDialogDescription],
  host: { 'data-slot': 'alert-dialog-description' },
})
export class HlmAlertDialogDescription {
  constructor() {
    classes(() => 'text-muted-foreground text-sm');
  }
}
