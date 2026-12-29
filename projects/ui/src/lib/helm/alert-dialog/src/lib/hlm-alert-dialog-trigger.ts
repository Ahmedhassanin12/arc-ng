import { Directive } from '@angular/core';
import { BrnDialogTrigger } from '@spartan-ng/brain/dialog';

@Directive({
  selector: 'button[hlmAlertDialogTrigger]',
  exportAs: 'hlmAlertDialogTrigger',
  hostDirectives: [{ directive: BrnDialogTrigger, inputs: ['id', 'type'] }],
  host: { 'data-slot': 'alert-dialog-trigger' },
})
export class HlmAlertDialogTrigger {}
