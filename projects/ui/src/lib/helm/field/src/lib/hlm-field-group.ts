import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmFieldGroup],hlm-field-group',
  exportAs: 'hlmFieldGroup',
  host: { 'data-slot': 'field-group' },
})
export class HlmFieldGroup {
  constructor() {
    classes(() => 'group/field-group @container/field-group flex w-full flex-col gap-6 *:data-[slot=field-group]:gap-4');
  }
}
