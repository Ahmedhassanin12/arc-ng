import { Directive } from '@angular/core';
import { BrnComboboxLabel } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmComboboxLabel],hlm-combobox-label',
  exportAs: 'hlmComboboxLabel',
  hostDirectives: [{ directive: BrnComboboxLabel, inputs: ['id'] }],
  host: { 'data-slot': 'combobox-label' },
})
export class HlmComboboxLabel {
  constructor() {
    classes(() => 'block px-2 py-1.5 text-sm text-muted-foreground');
  }
}
