import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: 'fieldset[hlmFieldSet]',
  exportAs: 'hlmFieldSet',
  host: { 'data-slot': 'field-set' },
})
export class HlmFieldSet {
  constructor() {
    classes(() => 'flex flex-col gap-6 has-[>[data-slot=radio-group]]:gap-3');
  }
}
