import { Directive } from '@angular/core';
import { BrnComboboxGroup } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmComboboxGroup],hlm-combobox-group',
  exportAs: 'hlmComboboxGroup',
  hostDirectives: [BrnComboboxGroup],
  host: { 'data-slot': 'combobox-group' },
})
export class HlmComboboxGroup {
  constructor() {
    classes(() => 'block data-hidden:hidden');
  }
}
