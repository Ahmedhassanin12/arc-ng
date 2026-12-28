import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmAlertAction]',
  exportAs: 'hlmAlertAction',
  host: {
    'data-slot': 'alert-action',
  },
})
export class HlmAlertAction {
  constructor() {
    classes(() => 'col-start-2 row-span-2 row-start-1 flex items-center gap-2 self-center group-has-[>ng-icon]/alert:col-start-3');
  }
}
